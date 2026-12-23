import prisma from "@/lib/db";
import { inngest } from "../client";
import { getRepoFileContents } from "@/module/github/lib/github";
import { indexCodebase } from "@/module/ai/lib/rag";


export const indexRepo = inngest.createFunction(
    { id: "index-repo" },
    { event: "repository.connected" },
    async ({ event, step }) => {

        const { owner, repo, userId } = event.data
        const files = await step.run("fetch-files", async () => {
            const account = await prisma.account.findFirst({
                where: {
                    userId,
                    providerId: "github"
                }
            })
            if (!account) {
                throw new Error("No github accesstoken found")
            }
            return await getRepoFileContents(account.accessToken!, owner, repo)
        })
        const result = await step.run("index-codebase", async () => {
            const { indexedFiles } = await indexCodebase(`${owner}/${repo}`, files)
            return { success: true, indexedFiles }
        })

        return result
    },
);
