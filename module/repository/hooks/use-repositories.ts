"use client"
import { useInfiniteQuery } from "@tanstack/react-query"
import { fetchRepositories } from "../action"

export const useRepositories = () => {
    return useInfiniteQuery({
        queryKey: ["repositories"],
        queryFn: ({ pageParam }) => fetchRepositories(pageParam),
        initialPageParam: 1,
        getNextPageParam: (lastPage, allPages) => {
            if (lastPage.length < 10) return undefined
            return allPages.length + 1
        }
    })
}