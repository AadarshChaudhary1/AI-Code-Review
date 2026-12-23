import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
// If your Prisma file is located elsewhere, you can change the path

import prisma from "./db";
import {polar,checkout,portal,usage,webhooks} from "@polar-sh/better-auth"
import { polarClient } from "@/module/payment/config/polar";
import { updatePolarCustomerId, updateUserTier } from "@/module/payment/lib/subscription";
export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "postgresql", // or "mysql", "postgresql", ...etc
    }),
    trustedOrigins: [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:3002",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
        process.env.BETTER_AUTH_URL || "",
        process.env.NEXT_PUBLIC_APP_BASE_URL || "",
    ].filter(Boolean),
    baseURL: process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_BASE_URL || "http://localhost:3000",
    socialProviders: {
        github: {
            enabled: true,
            clientId: process.env.GITHUB_CLIENT_ID!,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
            scope: ["repo"]
        }
    },
    plugins:[
       polar({
            client: polarClient,
            createCustomerOnSignUp: true,
            use: [
                checkout({
                    products: [
                        {
                            productId: "18183189-89c1-4dff-a837-ddf8dff1ceb8",
                            slug: "pro" // Custom slug for easy reference in Checkout URL, e.g. /checkout/codementor
                        }
                    ],
                    successUrl: process.env.POLAR_SUCCESS_URL||"/dashboard/subscription?success=true",
                    authenticatedUsersOnly: true
                }),
                 portal({
                returnUrl: process.env.NEXT_PUBLIC_APP_BASE_URL||"http://localhost:3000",
                
            }),
            usage(),
            webhooks({
                secret:process.env.POLAR_WEBHOOK_SECRET!,
                onSubscriptionActive:async (payload)=>{
                    const customerId=payload.data.customerId;
                    const user=await prisma.user.findUnique({
                        where:{
                            polarCustomerId:customerId
                        }
                    })
                    if(user){
                        await updateUserTier(user.id,"PRO","ACTIVE",payload.data.id)

                    }
                  
                },

                onSubscriptionCanceled:async (payload)=>{
                       const customerId=payload.data.customerId;
                    const user=await prisma.user.findUnique({
                        where:{
                            polarCustomerId:customerId
                        }
                    })
                    if(user){
                        await updateUserTier(user.id,user.subscriptionTier as any,"CANCELED",payload.data.id)
                        
                    }
                },
                onSubscriptionRevoked:async (payload)=>{

                       const customerId=payload.data.customerId;
                    const user=await prisma.user.findUnique({
                        where:{
                            polarCustomerId:customerId
                        }
                    })
                    if(user){
                        await updateUserTier(user.id,"FREE","EXPIRED")
                        
                    }
                },
                onOrderPaid:async ()=>{},
                onCustomerCreated:async (payload)=>{
                    
                    const user=await prisma.user.findUnique({
                        where:{
                           email:payload.data.email
                        }
                    })
                    if(user){
                        await updatePolarCustomerId(user.id,payload.data.id)
                        
                    }
                }

            })
            ],
           
            
            
        })
    ]
});