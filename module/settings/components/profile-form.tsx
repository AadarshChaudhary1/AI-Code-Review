"use client"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getUserProfile,
  updateUserProfile,
} from "@/module/settings/actions";

import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function ProfileForm(){
const queryClient=useQueryClient()
const [name,setName]=useState("")
const [email ,setEmail]=useState("")
const {data:profile, isLoading}=useQuery({
    queryKey:["profile"],
    queryFn:async ()=> await getUserProfile(),
    staleTime:1000*60*5,
    refetchOnWindowFocus:false,
    
})
useEffect(()=>{
    if(profile){
        setName(profile.name||"")
        setEmail(profile.email||"")
    }
},[profile])

const updateMutation=useMutation({
    mutationFn:async (data:{name?:string,email?:string})=>{
        return await updateUserProfile(data)
    },
    onSuccess:async(result)=>{
       if(result?.success){
        toast.success("Profile updated successfully")
        queryClient.invalidateQueries({
            queryKey:["user-profile"]
        })
       }
    },
    onError:async()=>toast.error("Failed to update profile")
})

const handleSubmit=(e:React.FormEvent)=>{
    e.preventDefault()
    updateMutation.mutate({name,email})
}
return(
    <Card>
        <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Update your profile</CardDescription>
        </CardHeader>
        <CardContent>
            <form onSubmit={handleSubmit}>
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Name</Label>
                        <Input value={name} onChange={(e)=>setName(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Email</Label>
                        <Input value={email} onChange={(e)=>setEmail(e.target.value)} />
                    </div>
                    <Button type="submit" disabled={updateMutation.isPending}>
                        {updateMutation.isPending ? "Updating..." : "Update"}
                    </Button>
                </div>
            </form>
        </CardContent>
    </Card>
)
}