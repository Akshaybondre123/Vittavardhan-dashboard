"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { CircleUser, Search, Menu, Eye, RefreshCw, Filter, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { MainSidebar } from "@/components/main-sidebar"
import { SidebarInset } from "@/components/ui/sidebar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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

interface ApiResponse {
  count: number
  issues: Issue[]
  message: string
}

export default function IssuesPage() {
  const [issues, setIssues] = useState<Issue[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [refreshing, setRefreshing] = useState(false)
  const [statusFilter, setStatusFilter] = useState("ALL")
  const [closingIssue, setClosingIssue] = useState<Issue | null>(null)
  const [closeDialogOpen, setCloseDialogOpen] = useState(false)
  const [closeLoading, setCloseLoading] = useState(false)

  // Fetch issues from API using the provided endpoint
  const fetchIssues = async () => {
    try {
      setRefreshing(true)
      const response = await fetch(`https://buyer.vittavardhan.com/issues`)

      if (response.ok) {
        const data: ApiResponse = await response.json()
        setIssues(data.issues || [])
      } else {
        console.error('Failed to fetch issues:', response.status)
        setIssues([])
      }
    } catch (error) {
      console.error('Error fetching issues:', error)
      setIssues([])
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchIssues()
  }, [])

  // Close issue function
  const closeIssue = async () => {
    if (!closingIssue) return

    try {
      setCloseLoading(true)
      const response = await fetch('https://buyer.vittavardhan.com/issue/close', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          issue_id: closingIssue.issue_id
        })
      })

      if (response.ok) {
        // Refresh the issues list to get updated status
        await fetchIssues()
        setCloseDialogOpen(false)
        setClosingIssue(null)
      } else {
        console.error('Failed to close issue:', response.status)
        alert('Failed to close issue. Please try again.')
      }
    } catch (error) {
      console.error('Error closing issue:', error)
      alert('Error closing issue. Please try again.')
    } finally {
      setCloseLoading(false)
    }
  }

  // Filter issues based on search term and status
  const filteredIssues = issues.filter(issue => {
    const matchesSearch =
      issue.short_desc.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.long_desc.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.complainant_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.complainant_phone.includes(searchTerm) ||
      issue.issue_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.order_id.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "ALL" || issue.status === statusFilter

    return matchesSearch && matchesStatus
  })

  // Get badge variant based on status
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

  // Get priority based on status and time
  const getPriority = (issue: Issue) => {
    const created = new Date(issue.issue_created_at)
    const now = new Date()
    const hoursDiff = (now.getTime() - created.getTime()) / (1000 * 60 * 60)

    if (issue.status === 'OPEN' && hoursDiff > 24) return 'High'
    if (issue.status === 'OPEN') return 'Medium'
    return 'Low'
  }

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // Get status options from actual issues
  const statusOptions = ["ALL", "OPEN", "IN-PROGRESS", "RESOLVED", "CLOSED"]

  if (loading) {
    return (
      <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
        <MainSidebar />
        <SidebarInset>
          <div className="flex items-center justify-center h-full">
            <div className="flex flex-col items-center gap-2">
              <RefreshCw className="h-6 w-6 animate-spin" />
              <p>Loading issues...</p>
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
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search by description, name, phone, issue ID, or order ID..."
                className="w-full appearance-none bg-background pl-8 shadow-none md:w-2/3 lg:w-1/3"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchIssues()}
            disabled={refreshing}
            className="gap-1"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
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
            <div>
              <h1 className="text-lg font-semibold md:text-2xl">Customer Issues</h1>
              <p className="text-sm text-muted-foreground">
                Managing customer grievances from ONDC IGM system
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                {filteredIssues.length} issue{filteredIssues.length !== 1 ? 's' : ''}
              </span>
              <Button asChild>
                <Link href="/issues/create">Create Issue</Link>
              </Button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Filters:</span>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map(status => (
                  <SelectItem key={status} value={status}>
                    {status === "ALL" ? "All Statuses" : status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {filteredIssues.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <div className="text-center">
                  <h3 className="text-lg font-semibold">
                    {searchTerm || statusFilter !== "ALL" ? 'No matching issues found' : 'No issues found'}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-2">
                    {searchTerm || statusFilter !== "ALL"
                      ? 'Try adjusting your search or filter criteria'
                      : 'No customer issues have been reported yet'
                    }
                  </p>
                  {(searchTerm || statusFilter !== "ALL") && (
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => {
                        setSearchTerm("")
                        setStatusFilter("ALL")
                      }}
                    >
                      Clear Filters
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>ONDC IGM Issues</CardTitle>
                <CardDescription>
                  Customer grievances and issues managed through ONDC Issue & Grievance Management protocol
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Issue ID</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Complainant</TableHead>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredIssues.map((issue, index) => (
                      <TableRow key={issue.ID} className={index % 2 === 1 ? "bg-muted/50" : ""}>
                        <TableCell className="font-medium">
                          <div className="flex flex-col">
                            <span className="font-mono text-xs">{issue.issue_id}</span>
                            <Badge variant="outline" className="w-fit text-xs mt-1">
                              {issue.category}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="max-w-[200px]">
                            <p className="font-medium text-sm line-clamp-2">{issue.short_desc}</p>
                            {issue.long_desc && (
                              <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                                {issue.long_desc}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusVariant(issue.status)}>
                            {issue.status}
                          </Badge>
                          {issue.resolution_short_desc && (
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                              {issue.resolution_short_desc}
                            </p>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant={getPriority(issue) === 'High' ? 'destructive' : 'secondary'}>
                            {getPriority(issue)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium text-sm">{issue.complainant_name}</span>
                            <span className="text-xs text-muted-foreground">{issue.complainant_phone}</span>
                            {issue.complainant_email && (
                              <span className="text-xs text-muted-foreground truncate">
                                {issue.complainant_email}
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <code className="text-xs bg-muted px-1 py-0.5 rounded">
                            {issue.order_id}
                          </code>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="text-sm">{formatDate(issue.issue_created_at)}</span>
                            <span className="text-xs text-muted-foreground">
                              Updated: {formatDate(issue.issue_updated_at)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-2 justify-end">
                            <Button variant="ghost" size="icon" asChild>
                              <Link href={`/issues/update/${issue.issue_id}`}>
                                <Eye className="h-4 w-4" />
                                <span className="sr-only">View Details</span>
                              </Link>
                            </Button>
                            {issue.status !== 'CLOSED' && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setClosingIssue(issue)
                                  setCloseDialogOpen(true)
                                }}
                              >
                                <X className="h-4 w-4" />
                                <span className="sr-only">Close Issue</span>
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* Close Issue Confirmation Dialog */}
          <AlertDialog open={closeDialogOpen} onOpenChange={setCloseDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Close Issue</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to close issue <strong>{closingIssue?.issue_id}</strong>?
                  This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={closeLoading}>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={closeIssue}
                  disabled={closeLoading}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {closeLoading ? "Closing..." : "Close Issue"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </main>
      </SidebarInset>
    </div>
  )
}