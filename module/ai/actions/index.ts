"use server"

import { inngest } from "@/inngest/client"
import prisma from "@/lib/db"
import { canCreateReview,incrementReviewCount } from "@/module/payment/lib/subscription"
export async function reviewPullRequest(owner:string,repo:string,prNumber:number){
    try{
        console.log("from module/ai/actions/index.ts")
    console.log(owner,repo,prNumber)
    const repository=await prisma.repository.findFirst({

        where:{
            owner,
            name:repo
        },
        include:{
            user:{
                include:{
                    accounts:{
                        where:{
                            providerId:"github"
                        }
                    }
                }
            }
        }
    })
    if(!repository){
        throw new Error(`Repositry ${owner}/${repo} not found in database plz reconnect the repo`)

    }
    const canReview=await canCreateReview(repository.user.id,repository.id)
    if(!canReview){
        throw new Error(`You have reached the limit of reviews for this repository`)
    }
    await incrementReviewCount(repository.user.id,repository.id)
    const githubAccount=repository.user.accounts[0]
    if(!githubAccount.accessToken){
        throw new Error(`No github access token found for user ${repository.user.id}`)
    }
    await inngest.send({
        name:"pr.review.requested",
        data:{
            owner,
            repo,
            prNumber,
            userId:repository.user.id
        }
    })
    return {success:true,message:"pr Review Queued"}
}
catch(error){
   try{
    const repository=await prisma.repository.findFirst({
        where:{
            owner,
            name:repo
        }
    })
    if(repository){
        await prisma.review.create({
            data:{
                repositoryId:repository.id,
                prNumber,
                prTitle:"Failed to fetch pr title",
                prUrl:`https://github.com/${owner}/${repo}/pull/${prNumber}`,
                review:`Error:  ${error instanceof Error ? error.message : "unknown error"}`,
                status:"failed"
            }
        })
    }
   }
   catch(dbError){
    console.log("Failed to save Error To the database",dbError)
   }
}
}