"use server"

import { auth } from "@/lib/auth"
import prisma from "@/lib/db"
import { revalidatePath } from "next/cache"
import { headers } from "next/headers"
import { deleteWebhook } from "@/module/github/lib/github"

export async function getUserProfile() {
    try {
        const session = await auth.api.getSession({
            headers: await headers()
        })
        if (!session?.user) {
            throw new Error("Unauthorized")
        }
        const user = await prisma.user.findUnique({
            where: {
                id: session.user.id
            },
            select: {
                id: true,
                name: true,
                email: true,
                image: true,
                createdAt: true

            }
        })
        return user
    } catch (error) {
        console.log("Failed to get user profile", error)
        return null
    }
}
export async function updateUserProfile(data: { name?: string, email?: string }) {
    try {
        const session = await auth.api.getSession({
            headers: await headers()
        })
        if (!session?.user) {
            throw new Error("Unauthorized")
        }
        const user = await prisma.user.update({
            where: {
                id: session.user.id
            },
            data: {
                name: data.name,
                email: data.email
            },
            select: {
                id: true,
                name: true,
                email: true

            }
        })
        revalidatePath("/dashboard/settings", "page")
        return {
            success: true,
            user
        }
    } catch (error) {
        console.log("Failed to update user profile", error)
        return null
    }
}
export async function getConnectedRepositories() {
    try {
        const session = await auth.api.getSession({
            headers: await headers()
        })
        if (!session?.user) {
            throw new Error("Unauthorized")
        }
        const repositories = await prisma.repository.findMany({
            where: {
                userId: session.user.id
            },
            select: {
                id: true,
                name: true,
                fullName: true,
                url: true,
                createdAt: true,



            },
            orderBy: {
                createdAt: "desc"
            }
        })
        return repositories
    } catch (error) {
        console.log("Failed to get user repositories", error)
        return []
    }
}
export const disconnectRepository = async (repositoryId: string) => {
    try {
        const session = await auth.api.getSession({
            headers: await headers()
        })
        if (!session?.user) {
            throw new Error("Unauthorized")
        }
        const repositories = await prisma.repository.findUnique({
            where: {
                id: repositoryId,
                userId: session.user.id
            }


        })
        if (!repositories) {
            throw new Error("Repository not found")
        }
        await deleteWebhook(repositories.owner, repositories.name)
        await prisma.repository.delete({
            where: {
                id: repositoryId,
                userId: session.user.id
            }
        })
        revalidatePath("/dashboard/settings", "page")
        revalidatePath("/dashboard/repository", "page")
        return repositories
    } catch (error) {
        console.log("Failed to get user repositories", error)
        return {
            success: false,
            error: "Failed to disconnect repository"
        }
    }
}
export async function disconnectALLRepositories() {
    try {
        const session = await auth.api.getSession({
            headers: await headers()
        })
        if (!session?.user) {
            throw new Error("Unauthorized")
        }
        const repositories = await prisma.repository.findMany({
            where: {
                userId: session.user.id
            }
        })

        if (repositories.length === 0) {
            return {
                success: false,
                error: "No repositories found"
            }
        }

        await Promise.all(repositories.map((repository) => deleteWebhook(repository.owner, repository.name)))
        await prisma.repository.deleteMany({
            where: {
                userId: session.user.id
            }
        })
        revalidatePath("/dashboard/settings", "page")
        revalidatePath("/dashboard/repository", "page")

        return {
            success: true,
            count: repositories.length
        }
    } catch (error) {
        console.log("Failed to get user repositories", error)
        return {
            success: false,
            error: "Failed to disconnect repository"
        }
    }
}