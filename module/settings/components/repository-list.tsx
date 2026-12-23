'use client'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getConnectedRepositories,
  disconnectRepository,
  disconnectALLRepositories,
} from "@/module/settings/actions";

import { toast } from "sonner";

import {
  ExternalLink,
  Trash2,
  AlertTriangle,
} from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useState } from "react";

export function RepositortList() {
  const queryClient = useQueryClient()
  const [disconnectAllOpen, setDisconnectAllOpen] = useState(false)
  const { data: repositories, isLoading } = useQuery({
    queryKey: ["connected-repositories"],
    queryFn: async () => await getConnectedRepositories(),
    staleTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,

  })
  const dissconnectMutation = useMutation({
    mutationFn: async (repositoryId: string) => await disconnectRepository(repositoryId),
    onSuccess: async () => {
      toast.success("Repository disconnected successfully")
      queryClient.invalidateQueries({
        queryKey: ["connected-repositories"],
      }),
        queryClient.invalidateQueries({
          queryKey: ["dashboard-stats"],
        })

    },
    onError: async () => {
      toast.error("Failed to disconnect repository")
    }
  })
  const disconnectAllMutation = useMutation({
    mutationFn: async () => await disconnectALLRepositories(),
    onSuccess: async (result) => {
      if (result?.success) {
        toast.success("All repositories disconnected successfully")
        queryClient.invalidateQueries({
          queryKey: ["connected-repositories"],
        }),
          queryClient.invalidateQueries({
            queryKey: ["dashboard-stats"],
          }),
          setDisconnectAllOpen(false)
      }
      else {
        toast.error("Failed to disconnect all repositories")
      }

    },
    onError: async () => {
      toast.error("Failed to disconnect all repositories")
    }
  })

  // Loading state
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Connected Repositories</CardTitle>
          <CardDescription>Manage your connected GitHub repositories</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-20 bg-muted rounded"></div>
            <div className="h-20 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Empty state
  if (!repositories || repositories.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Connected Repositories</CardTitle>
          <CardDescription>Manage your connected GitHub repositories</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <p>No repositories connected yet.</p>
            <p className="text-sm mt-2">Go to the Repository page to connect your first repository.</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Connected Repositories</CardTitle>
            <CardDescription>Manage your connected GitHub repositories</CardDescription>
          </div>
          {repositories && repositories.length > 0 && (
            <AlertDialog open={disconnectAllOpen} onOpenChange={setDisconnectAllOpen}>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Disconnect All
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                    Disconnect All Repositories?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    This will disconnect all {repositories.length} repositories and delete all associated AI reviews.
                    This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => disconnectAllMutation.mutate()}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    disabled={disconnectAllMutation.isPending}
                  >
                    {disconnectAllMutation.isPending ? "Disconnecting..." : "Disconnect All"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {repositories.map((repo) => (
            <div key={repo.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">{repo.name}</h3>
                  <Badge variant="secondary">{repo.fullName}</Badge>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  Connected {new Date(repo.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" asChild>
                  <a href={repo.url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => dissconnectMutation.mutate(repo.id)}
                  disabled={dissconnectMutation.isPending}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Disconnect
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}