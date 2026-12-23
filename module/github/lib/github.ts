import { Octokit } from "octokit"
import { auth } from "@/lib/auth"
import prisma from "@/lib/db"
import { headers } from "next/headers"
export const getGithubToken = async () => {
    const session = await auth.api.getSession({
        headers: await headers()
    })
    if (!session) {
        throw new Error("Unauthorized")
    }
    const account = await prisma.account.findFirst({
        where: {
            userId: session.user.id,
            providerId: "github"
        }
    })
    if (!account?.accessToken) {
        throw new Error("Unauthorized")
    }
    return account.accessToken
}
export async function fetchUserContribution(token: String, username: string) {
    const octokit = new Octokit({
        auth: token
    })

    // Calculate date range for the last year
    const to = new Date();
    const from = new Date();
    from.setFullYear(from.getFullYear() - 1);

    const query = `query ($username: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $username) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            contributionCount
            date
            color
          }
        }
      }
    }
  }
}`

    type contributiondata = {
        user: {
            contributionsCollection: {
                contributionCalendar: {
                    totalContributions: number,
                    weeks: {
                        contributionDays: {
                            contributionCount: number,
                            date: string,
                            color: string
                        }[]
                    }[]
                }
            }
        }
    }
    try {
        const response: contributiondata = await octokit.graphql(query, {
            username,
            from: from.toISOString(),
            to: to.toISOString()
        })
        return response.user.contributionsCollection.contributionCalendar
    } catch (error) {
        console.log(error)
        return null
    }
}
export const getRepositories = async (page: number = 1, perPage: number = 10) => {
    const token = await getGithubToken()
    const octokit = new Octokit({
        auth: token
    })
    const response = await octokit.rest.repos.listForAuthenticatedUser({
        sort: "updated",
        visibility: "all",
        direction: "desc",
        per_page: perPage,
        page: page,
    })
    return response.data
}
export const createWebhook = async (owner: string, repo: string) => {
    const token = await getGithubToken()
    const octokit = new Octokit({
        auth: token
    })
    const webhookUrl = `${process.env.NEXT_PUBLIC_APP_BASE_URL}/api/webhooks/github`
    const { data: hooks } = await octokit.rest.repos.listWebhooks({
        owner,
        repo,
    })
    const existingHook = hooks.find((hook) => hook.config.url === webhookUrl)
    console.log("frmo github.ts existinghook",existingHook);
    if (existingHook) {
        return existingHook
    }
    const response = await octokit.rest.repos.createWebhook({
        owner,
        repo,
        events: ["pull_request"],
        config: {
            url: webhookUrl,
            content_type: "json",
        },
    })
    console.log("from createdhook github.ts",response.data);
    return response.data
}

export const deleteWebhook = async (owner: string, repo: string) => {
    const token = await getGithubToken()
    const octokit = new Octokit({
        auth: token
    })
    const webhookUrl = `${process.env.NEXT_PUBLIC_APP_BASE_URL}/api/webhooks/github`

    const { data: hooks } = await octokit.rest.repos.listWebhooks({
        owner,
        repo,
    })

    const existingHook = hooks.find((hook) => hook.config.url === webhookUrl)

    if (existingHook) {
        await octokit.rest.repos.deleteWebhook({
            owner,
            repo,
            hook_id: existingHook.id,
        })
        return true
    }

    return false
}
export const getRepoFileContents = async (token: string, owner: string, repo: string, path: string = ""): Promise<{ path: string, content: string }[]> => {
    const octokit = new Octokit({
        auth: token
    })
    const { data } = await octokit.rest.repos.getContent({
        owner,
        repo,
        path
    })
    if (!Array.isArray(data)) {
        if (data.type == "file" && data.content) {
            return [{
                path: data.path,
                content: Buffer.from(data.content, "base64").toString("utf-8")
            }]
        }
        return []
    }
    let files: { path: string, content: string }[] = []
   for (const item of data) {
  if (item.type === "file") {
    // https://octokit.github.io/rest.js/v22/#repos limit of 1000 files at a time
    const { data: fileData } = await octokit.rest.repos.getContent({
      owner,
      repo,
      path: item.path,
    });

    if (!Array.isArray(fileData) && fileData.type === "file" && fileData.content) {
      // Filter out non-code files if needed (images, etc.)
      // For now, let's include everything that looks like text
      if (!item.path.match(/\.(png|jpg|jpeg|gif|svg|ico|pdf|zip|tar|gz)$/i)) {
        files.push({
          path: item.path,
          content: Buffer.from(fileData.content, "base64").toString("utf-8"),
        });
      }
    }
  } else if (item.type === "dir") {
    const subFiles = await getRepoFileContents(token, owner, repo, item.path);
    files = files.concat(subFiles);
  }
}

return files;


}
export async function getPullRequestDiff(token:string,owner:string,repo:string,prNumber:number){
    const octokit=new Octokit({
        auth:token
    })
    const {data:pr}=await octokit.rest.pulls.get({
        owner,
        repo,
        pull_number:prNumber
    })
    // https://octokit.github.io/rest.js/v22/#pulls-get
    const {data:diff}=await octokit.rest.pulls.get({
        owner,
        repo,
        pull_number:prNumber,
        mediaType:{
            format:"diff"
        }
    })
    return {
        diff:diff as unknown as string,
        title:pr.title,
        description:pr.body||"",
    }
}
export async function postReviewComment(
    token:string,
    owner:string,
    repo:string,
    prNumber:number,
    review:string
){
    const octokit=new Octokit({auth:token});
    await octokit.rest.issues.createComment({
        owner,
        repo,
        issue_number:prNumber,
        body: `## 🤖 AI Code Review\n\n${review}\n\n---\n*Powered by CodeReview*`,


    })
}