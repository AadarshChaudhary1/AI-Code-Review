"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { useQuery } from "@tanstack/react-query"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"

import {
  Check,
  X,
  Loader2,
  RefreshCw,
  ExternalLink,
} from "lucide-react"

import { toast } from "sonner"
import { checkout, customer } from "@/lib/auth-client"
import { getSubscriptionData, syncSubscriptionStatus } from "@/module/payment/action"


// ------------------------------------
// PLAN FEATURES
// ------------------------------------
const PLAN_FEATURES = {
  free: [
    { name: "Up to 5 repositories", included: true },
    { name: "Up to 5 reviews per repository", included: true },
    { name: "Basic code reviews", included: true },
    { name: "Community support", included: true },
    { name: "Advanced analytics", included: false },
    { name: "Priority support", included: false },
  ],
  pro: [
    { name: "Unlimited repositories", included: true },
    { name: "Unlimited reviews", included: true },
    { name: "Advanced code reviews", included: true },
    { name: "Email support", included: true },
    { name: "Advanced analytics", included: true },
    { name: "Priority support", included: true },
  ],
}

// ------------------------------------
// PAGE
// ------------------------------------
export default function SubscriptionPage() {
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  const [portalLoading, setPortalLoading] = useState(false)
  const [syncLoading, setSyncLoading] = useState(false)

  const searchParams = useSearchParams()
  const success = searchParams.get("success")

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["subscription-data"],
    queryFn: getSubscriptionData,
    refetchOnWindowFocus: true,
  })

  // ------------------------------------
  // HANDLERS
  // ------------------------------------
  const handleSync = async () => {
    try {
      setSyncLoading(true)

      const result = await syncSubscriptionStatus()

      if (result.success) {
        toast.success("Subscription status updated")
        refetch()
      } else {
        toast.error("Failed to sync subscription")
      }
    } catch {
      toast.error("Failed to sync subscription")
    } finally {
      setSyncLoading(false)
    }
  }

  const handleUpgrade = async () => {
    try {
      setCheckoutLoading(true)

      await checkout({
        slug: "pro",
      })
    } catch (error) {
      console.error("Failed to initiate checkout:", error)
      toast.error("Failed to start checkout")
    } finally {
      setCheckoutLoading(false)
    }
  }

  const handleManageSubscription = async () => {
    try {
      setPortalLoading(true)
      await customer.portal()
    } catch (error) {
      console.error("Failed to open portal:", error)
      toast.error("Failed to open billing portal")
    } finally {
      setPortalLoading(false)
    }
  }
  useEffect(()=>{
    if(success=="true"){
      const sync=async()=>{
       try{
         await syncSubscriptionStatus();
         refetch()
       }
       catch{
        toast.error("Failed to sync subscription")
       }
      }
      sync()
    }
  
  },[success,refetch])
  // ------------------------------------
  // STATES
  // ------------------------------------
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          Failed to load subscription data.
          <Button
            variant="outline"
            size="sm"
            className="ml-4"
            onClick={() => refetch()}
          >
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    )
  }

  if (!data?.user) {
    return (
      <div>
        <h1 className="text-3xl font-bold">Subscription Plans</h1>
        <p className="text-muted-foreground">
          Please sign in to view subscription options
        </p>
      </div>
    )
  }

  const currentTier = data.user.subscriptionTier as "FREE" | "PRO"
  const isPro = currentTier === "PRO"
  const isActive = data.user.subscriptionStatus === "ACTIVE"

  // ------------------------------------
  // UI
  // ------------------------------------
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Subscription Plans
          </h1>
          <p className="text-muted-foreground">
            Choose the perfect plan for your needs
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleSync}
          disabled={syncLoading}
        >
          {syncLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4 mr-2" />
          )}
          Sync Status
        </Button>
      </div>

      {/* Success Alert */}
      {success === "true" && (
        <Alert className="border-green-500 bg-green-50 dark:bg-green-950">
          <Check className="h-4 w-4 text-green-600" />
          <AlertTitle>Success</AlertTitle>
          <AlertDescription>
            Your subscription has been updated successfully.
          </AlertDescription>
        </Alert>
      )}

      {/* Plans */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* FREE */}
        <Card className={!isPro ? "ring-2 ring-primary" : ""}>
          <CardHeader>
            <CardTitle>Free</CardTitle>
            {!isPro && <Badge>Current Plan</Badge>}
          </CardHeader>

          <CardContent className="space-y-2">
            {PLAN_FEATURES.free.map((f) => (
              <div key={f.name} className="flex items-center gap-2">
                {f.included ? (
                  <Check className="h-4 w-4 text-primary" />
                ) : (
                  <X className="h-4 w-4 text-muted-foreground" />
                )}
                {f.name}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* PRO */}
        <Card className={isPro ? "ring-2 ring-primary" : ""}>
          <CardHeader>
            <CardTitle>Pro</CardTitle>
          </CardHeader>

          <CardContent className="space-y-2">
            {PLAN_FEATURES.pro.map((f) => (
              <div key={f.name} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary" />
                {f.name}
              </div>
            ))}

            {isPro && isActive ? (
              <Button
                className="w-full"
                variant="outline"
                onClick={handleManageSubscription}
                disabled={portalLoading}
              >
                {portalLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Opening Portal...
                  </>
                ) : (
                  <>
                    Manage Subscription
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            ) : (
              <Button
                className="w-full"
                onClick={handleUpgrade}
                disabled={checkoutLoading}
              >
                {checkoutLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Upgrade to Pro"
                )}
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
