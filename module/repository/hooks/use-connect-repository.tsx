"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { number } from "zod"
import { connectRepository } from "../action"
import { toast } from "sonner"

export const useConnectRepository = () => {
    const queyClient = useQueryClient()
    return useMutation({
        mutationFn: async({owner,repo,githubId}:{owner:string,repo:string,githubId:number})=>{
            return await connectRepository(owner,repo,githubId.toString())
        },
        onSuccess: () => {
            toast.success("Repository connected successfully")
            queyClient.invalidateQueries({
                queryKey: ["repositories"]
            })
        },
        onError: (error) => {
            toast.error("Failed to connect repository")
            console.log("Failed to connect repository",error)
        }
    })
}