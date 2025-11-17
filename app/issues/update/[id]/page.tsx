"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { CircleUser, Search, Menu, ArrowLeft, Calendar, Phone, Mail, User, FileText, Clock, Building, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MainSidebar } from "@/components/main-sidebar"
import { SidebarInset } from "@/components/ui/sidebar"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface PageProps {
  params: {
    id: string
  }
  searchParams: { [key: string]: string | string[] | undefined }
}

interface Issue {
  ID: number
  CreatedAt: string
  UpdatedAt: string
  DeletedAt: string | null
  issue_id: string
  transaction_id: string
  order_id: string
  provider_id: string
  category: string
  sub_category: string
  issue_type: string
  status: string
  rating: string
  complainant_name: string
  complainant_phone: string
  complainant_email: string
  short_desc: string
  long_desc: string
  additional_desc_url: string
  additional_desc_content_type: string
  images: any
  source_network_participant_id: string
  source_type: string
  expected_response_time: string
  expected_resolution_time: string
  complainant_actions: any
  respondent_actions: any[]
  resolution_short_desc: string
  resolution_long_desc: string
  resolution_action_triggered: string
  resolution_provider_org_name: string
  resolution_provider_phone: string
  resolution_provider_email: string
  resolution_provider_person_name: string
  bap_id: string
  bap_uri: string
  bpp_id: string
  bpp_uri: string
  domain: string
  issue_created_at: string
  issue_updated_at: string
}

export default function ViewIssuePage({ params }: PageProps) {
  const issueId = params.id
  const [issueData, setIssueData] = useState<Issue | null>(null)
  const [loading, setLoading] = useState(true)
  const [closingIssue, setClosingIssue] = useState(false)
  const [closeDialogOpen, setCloseDialogOpen] = useState(false)

  // Fetch issue data from API
  const fetchIssueData = async () => {
    try {
      setLoading(true)
      const response = await fetch(`https://buyer.vittavardhan.com/issues`)
      
      if (response.ok) {
        const data = await response.json()
        // Find the specific issue by ID
        const issue = data.issues?.find((issue: Issue) => issue.issue_id === issueId)
        setIssueData(issue || null)
      } else {
        console.error('Failed to fetch issues:', response.status)
        setIssueData(null)
      }
    } catch (error) {
      console.error('Error fetching issue:', error)
      setIssueData(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchIssueData()
  }, [issueId])

  // Close issue function
  const closeIssue = async () => {
    if (!issueData) return

    try {
      setClosingIssue(true)
      const response = await fetch('https://buyer.vittavardhan.com/issue/close', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          issue_id: issueData.issue_id
        })
      })

      if (response.ok) {
        // Refresh the issue data to get updated status
        await fetchIssueData()
        setCloseDialogOpen(false)
      } else {
        console.error('Failed to close issue:', response.status)
        alert('Failed to close issue. Please try again.')
      }
    } catch (error) {
      console.error('Error closing issue:', error)
      alert('Error closing issue. Please try again.')
    } finally {
      setClosingIssue(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusVariant = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'OPEN':
        return 'pending'
      case 'IN-PROGRESS':
      case 'PROCESSING':
        return 'pending'
      case 'RESOLVED':
      case 'CLOSED':
        return 'approved'
      default:
        return 'pending'
    }
  }

  if (loading) {
    return (
      <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
        <MainSidebar />
        <SidebarInset>
          <div className="flex items-center justify-center h-full">
            <div className="flex flex-col items-center gap-2">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              <p>Loading issue details...</p>
            </div>
          </div>
        </SidebarInset>
      </div>
    )
  }

  if (!issueData) {
    return (
      <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
        <MainSidebar />
        <SidebarInset>
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <h3 className="text-lg font-semibold">Issue not found</h3>
              <p className="text-sm text-muted-foreground mt-2">
                The issue you're looking for doesn't exist or has been removed.
              </p>
              <Button asChild className="mt-4">
                <Link href="/issues">Back to Issues</Link>
              </Button>
            </div>
          </div>
        </SidebarInset>
      </div>
    )
  }

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <MainSidebar />
      <SidebarInset>
        <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6">
          <SidebarTrigger className="shrink-0 md:hidden bg-transparent">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </SidebarTrigger>
          <div className="w-full flex-1">
            <form>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search..."
                  className="w-full appearance-none bg-background pl-8 shadow-none md:w-2/3 lg:w-1/3"
                />
              </div>
            </form>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="icon" className="rounded-full">
                <CircleUser className="h-5 w-5" />
                <span className="sr-only">Toggle user menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/profile">Profile</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/settings">Settings</Link>
              </DropdownMenuItem>
              <DropdownMenuItem>Support</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Logout</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="outline" size="icon" asChild>
                <Link href="/issues">
                  <ArrowLeft className="h-4 w-4" />
                  <span className="sr-only">Back to Issues</span>
                </Link>
              </Button>
              <h1 className="text-lg font-semibold md:text-2xl">Issue Details</h1>
            </div>
            {issueData.status !== 'CLOSED' && (
              <Button 
                variant="destructive"
                onClick={() => setCloseDialogOpen(true)}
                disabled={closingIssue}
                className="gap-2"
              >
                <X className="h-4 w-4" />
                {closingIssue ? "Closing..." : "Close Issue"}
              </Button>
            )}
          </div>

          {/* Issue Information Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Issue #{issueData.issue_id}</CardTitle>
                  <CardDescription>
                    Created on {formatDate(issueData.issue_created_at)}
                  </CardDescription>
                </div>
                <Badge variant={getStatusVariant(issueData.status)}>
                  {issueData.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="grid gap-6">
              {/* Issue Description */}
              <div className="grid gap-4">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <h3 className="font-semibold">Issue Description</h3>
                </div>
                <div className="grid gap-2">
                  <p className="font-medium">{issueData.short_desc}</p>
                  <p className="text-sm text-muted-foreground">{issueData.long_desc}</p>
                </div>
              </div>

              {/* Complainant Information */}
              <div className="grid gap-4">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <h3 className="font-semibold">Complainant Information</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    <div>
                      <p className="text-sm font-medium">Name</p>
                      <p className="text-sm text-muted-foreground">{issueData.complainant_name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    <div>
                      <p className="text-sm font-medium">Phone</p>
                      <p className="text-sm text-muted-foreground">{issueData.complainant_phone}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    <div>
                      <p className="text-sm font-medium">Email</p>
                      <p className="text-sm text-muted-foreground">{issueData.complainant_email}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order & Transaction Details */}
              <div className="grid gap-4">
                <div className="flex items-center gap-2">
                  <Building className="h-4 w-4 text-muted-foreground" />
                  <h3 className="font-semibold">Transaction Details</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Order ID</p>
                    <code className="text-xs bg-muted px-2 py-1 rounded">{issueData.order_id}</code>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Transaction ID</p>
                    <code className="text-xs bg-muted px-2 py-1 rounded">{issueData.transaction_id}</code>
                  </div>
                </div>
              </div>

              {/* Category & Timing */}
              <div className="grid gap-4">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <h3 className="font-semibold">Category & Timing</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm font-medium">Category</p>
                    <p className="text-sm text-muted-foreground">{issueData.category}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Sub Category</p>
                    <p className="text-sm text-muted-foreground">{issueData.sub_category}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Issue Type</p>
                    <p className="text-sm text-muted-foreground">{issueData.issue_type}</p>
                  </div>
                </div>
              </div>

              {/* Timeline */}
              <div className="grid gap-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <h3 className="font-semibold">Timeline</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Created</p>
                    <p className="text-sm text-muted-foreground">{formatDate(issueData.issue_created_at)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Last Updated</p>
                    <p className="text-sm text-muted-foreground">{formatDate(issueData.issue_updated_at)}</p>
                  </div>
                </div>
              </div>

              {/* Respondent Actions */}
              {issueData.respondent_actions && issueData.respondent_actions.length > 0 && (
                <div className="grid gap-4">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <h3 className="font-semibold">Response History</h3>
                  </div>
                  <div className="space-y-3">
                    {issueData.respondent_actions.map((action, index) => (
                      <div key={index} className="border-l-2 border-primary pl-4 py-2">
                        <p className="font-medium">{action.short_desc}</p>
                        <p className="text-xs text-muted-foreground">
                          By {action.updated_by.person.name} • {formatDate(action.updated_at)}
                        </p>
                        <Badge variant="outline" className="mt-1">
                          {action.respondent_action}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Close Issue Confirmation Dialog */}
          <AlertDialog open={closeDialogOpen} onOpenChange={setCloseDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Close Issue</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to close issue <strong>{issueData.issue_id}</strong>? 
                  This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={closingIssue}>Cancel</AlertDialogCancel>
                <AlertDialogAction 
                  onClick={closeIssue}
                  disabled={closingIssue}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {closingIssue ? "Closing..." : "Close Issue"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </main>
      </SidebarInset>
    </div>
  )
}