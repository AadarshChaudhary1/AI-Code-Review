import React from 'react'
import ProfileForm from '@/module/settings/components/profile-form'
import { RepositortList } from '@/module/settings/components/repository-list'

const SettingPage = () => {
  return (
    <div>
      <ProfileForm/>
      <RepositortList/>
    </div>
  )
}

export default SettingPage