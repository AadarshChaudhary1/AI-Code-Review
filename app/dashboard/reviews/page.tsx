"use client"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  ExternalLink,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react"
import { useQuery } from "@tanstack/react-query"

import { formatDistanceToNow } from "date-fns"
import { getReview } from "@/module/review/actions/indes"

export default function ReviewsPage() {
  const {
    data: reviews,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["reviews"],
    queryFn: async () => {
      return await getReview()
    },
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        Loading reviews…
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center py-20 text-destructive">
        Failed to load reviews
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Review History
        </h1>
        <p className="text-muted-foreground">
          View all AI-generated code reviews across repositories
        </p>
      </div>

      {/* Empty State */}
      {reviews?.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-muted-foreground">
              No reviews yet.  
              Connect a repository and open a pull request to get started.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reviews?.map((review: any) => (
            <Card
              key={review.id}
              className="transition-all hover:shadow-lg"
            >
              <CardHeader className="space-y-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">
                    {review.prTitle}
                  </CardTitle>

                  {/* Status Badge */}
                  {review.status === "completed" && (
                    <Badge className="gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Completed
                    </Badge>
                  )}

                  {review.status === "failed" && (
                    <Badge variant="destructive" className="gap-1">
                      <XCircle className="h-3 w-3" />
                      Failed
                    </Badge>
                  )}

                  {review.status === "pending" && (
                    <Badge variant="secondary" className="gap-1">
                      <Clock className="h-3 w-3" />
                      Pending
                    </Badge>
                  )}
                </div>

                <CardDescription>
                  {review.repository.fullName} • PR #{review.prNumber}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Time */}
                <div className="text-sm text-muted-foreground">
                  {formatDistanceToNow(
                    new Date(review.createdAt),
                    { addSuffix: true }
                  )}
                </div>

                {/* Review Preview */}
                <div className="rounded-lg bg-muted p-3">
                  <pre className="whitespace-pre-wrap text-xs leading-relaxed">
                    {review.review.substring(0, 280)}…
                  </pre>
                </div>

                {/* Actions */}
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="w-full"
                >
                  <a
                    href={review.prUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2"
                  >
                    View Full Review
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
