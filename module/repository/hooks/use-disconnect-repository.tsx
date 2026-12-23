"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { disconnectRepository } from "../action"
import { toast } from "sonner"

export const useDisconnectRepository = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: async ({ owner, repo, githubId }: { owner: string, repo: string, githubId: number }) => {
            return await disconnectRepository(owner, repo, githubId.toString())
        },
        onSuccess: () => {
            toast.success("Repository disconnected successfully")
            queryClient.invalidateQueries({
                queryKey: ["repositories"]
            })
        },
        onError: (error) => {
            toast.error("Failed to disconnect repository")
            console.log("Failed to disconnect repository", error)
        }
    })
}
