"use server"
import prisma from "@/lib/db"
import {auth} from "@/lib/auth"
import {headers} from "next/headers"
export async function getReview(){
    const session =await auth.api.getSession({
        headers:await headers()
    })
    if(!session) {
        throw new Error("Unauthorized")
    }
    const userId=session.user.id
    const reviews=await prisma.review.findMany({
        where:{
            repository:{
                userId
            }
        },
        include:{
            repository:true
        }
    })
    return reviews
}