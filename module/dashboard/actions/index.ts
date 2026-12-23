"use server"
import { fetchUserContribution, getGithubToken } from "@/module/github/lib/github"
import { Octokit } from "octokit"
import { auth } from "@/lib/auth"
import prisma from "@/lib/db"
import { headers } from "next/headers"
export async function getContributionStats() {
    try {
        const session = await auth.api.getSession({
            headers: await headers()
        })
        if (!session?.user) {
            throw new Error("Unauthorized")
        }
        const token = await getGithubToken()
        const octokit = new Octokit({
            auth: token
        })
        const { data: user } = await octokit.rest.users.getAuthenticated()
        const totalRepos = 30;
        const calender = await fetchUserContribution(token, user.login)
        if (!calender) return null;

        const contributions = calender.weeks.flatMap((week: any) =>
            week.contributionDays.map((day: any) => ({
                date: day.date,
                count: day.contributionCount,
                level: Math.min(4, Math.floor(day.contributionCount / 3))
            }))
        )

        return {
            totalContributions: calender.totalContributions || 0,
            contributions
        }
    }
    catch (error) {
        console.log(error)
        return null
    }
}
export async function getDashboardStats() {
    try {
        const session = await auth.api.getSession({
            headers: await headers()
        })
        if (!session?.user) {
            throw new Error("Unauthorized")
        }
        const token = await getGithubToken()
        const octokit = new Octokit({
            auth: token
        })
        const { data: user } = await octokit.rest.users.getAuthenticated()
        const totalRepos = 30;
        const calender = await fetchUserContribution(token, user.login)
        const totalCommits = calender?.totalContributions || 0;

        const { data: prs } = await octokit.rest.search.issuesAndPullRequests({
            q: `author:${user.login}`,
            sort: "created",
            order: "desc",
            per_page: 1
        })
        const totalPRs = prs.total_count;
        const totalreviews = 44
        return {
            totalRepos,
            totalCommits,
            totalPRs,
            totalreviews
        }
    }
    catch (error) {
        console.log(error)
        return {
            totalRepos: 0,
            totalCommits: 0,
            totalPRs: 0,
            totalreviews: 0
        }
    }
}
export async function getMonthlyActivity() {
    try {
        const session = await auth.api.getSession({
            headers: await headers()
        })
        if (!session?.user) {
            throw new Error("Unauthorized")
        }
        const token = await getGithubToken()
        const octokit = new Octokit({
            auth: token
        })
        const { data: user } = await octokit.rest.users.getAuthenticated()

        const calender = await fetchUserContribution(token, user.login)
        if (!calender) {
            return []
        }
        const monthlyData: {
            [key: string]: { commits: number, prs: number, review: number }
        } = {}
        const monthNames = [
            "January",
            "February",
            "March",
            "April",
            "May",
            "June",
            "July",
            "August",
            "September",
            "October",
            "November",
            "December"
        ]
        const now = new Date()
        for (let i = 5; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
            const monthKey = monthNames[date.getMonth()]
            monthlyData[monthKey] = {
                commits: 0,
                prs: 0,
                review: 0
            }
        }

        calender.weeks.forEach((week) => {
            week.contributionDays.forEach((day) => {
                const monthKey = monthNames[new Date(day.date).getMonth()]
                // Only add commits if this month is in our 6-month window
                if (monthlyData[monthKey]) {
                    monthlyData[monthKey].commits += day.contributionCount
                }
            })
        })
        const sizMonthAgo = new Date()
        sizMonthAgo.setMonth(sizMonthAgo.getMonth() - 6)
        const generateSampleReviews = () => {
            const sampleReviews = []
            const now = new Date()
            for (let i = 0; i < 45; i++) {
                const randomDaysAgo = Math.floor(Math.random() * 180)
                const reviewDate = new Date(now)
                reviewDate.setDate(reviewDate.getDate() - randomDaysAgo)
                sampleReviews.push({
                    createdAt: reviewDate,

                })
            }
            return sampleReviews
        }
        const reviews = generateSampleReviews()
        reviews.forEach(review => {
            const monthKey = monthNames[review.createdAt.getMonth()]
            if (monthlyData[monthKey]) {
                monthlyData[monthKey].review++
            }
        })
        const { data: prs } =
            await octokit.rest.search.issuesAndPullRequests({
                q: `author:${user.login} type:pr created:>${sizMonthAgo.toISOString().split("T")[0]
                    }`,
                per_page: 100,
            })

        prs.items.forEach((pr: any) => {
            const date = new Date(pr.created_at)
            const monthKey = monthNames[date.getMonth()]

            if (monthlyData[monthKey]) {
                monthlyData[monthKey].prs += 1
            }
        })

        return Object.keys(monthlyData).map((name) => ({
            name,
            ...monthlyData[name]
        }))
    }
    catch (error) {
        console.log(error)
        return []
    }
}
