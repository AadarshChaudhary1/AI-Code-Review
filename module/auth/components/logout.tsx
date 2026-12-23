"use client"
import {signIn,signOut,useSession,signUp} from "@/lib/auth-client"
import { useRouter } from "next/navigation"
import React from 'react'

const LogOut = ({
    children,
    className
}:{
    children:React.ReactNode,
    className?:string
}) => {
  const router=useRouter()
  return (
    <button onClick={() => signOut({
        fetchOptions:{
            onSuccess:()=>{
                router.push("/login")
            }
        }
    })}>{children}</button>
  )
}

export default LogOut