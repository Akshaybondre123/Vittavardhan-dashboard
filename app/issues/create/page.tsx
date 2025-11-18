"use client"

import { useState, useRef, useCallback } from "react"
import Link from "next/link"
import { CircleUser, Menu, ArrowLeft, AlertCircle, Upload, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { MainSidebar } from "@/components/main-sidebar"
import { SidebarInset } from "@/components/ui/sidebar"
import { IssueCategoryForm } from "@/components/issue-category-form"
import { IssueOption } from "@/lib/issue-categories"

interface SelectedIssueData {
    mainCategory: string
    subcategory: string
    issue: IssueOption
}

interface FileUpload {
    file: File
    url: string
    contentType: string
}

export default function CreateIssuePage() {
    const [selectedIssueData, setSelectedIssueData] = useState<SelectedIssueData | null>(null)
    const [formData, setFormData] = useState({
        shortDesc: "",
        longDesc: "",
        rating: "THUMBS-UP",
        expectedResponseTime: "PT1H",
        expectedResolutionTime: "P1D",
        externalRefId: "",
    })
    const [fileUpload, setFileUpload] = useState<FileUpload | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleSelectChange = useCallback((name: string, value: string) => {
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))
    }, [])

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            // Create a URL for the file (in production, you'd upload to a server)
            const url = URL.createObjectURL(file)
            const contentType = file.type || "application/octet-stream"
            setFileUpload({
                file,
                url,
                contentType,
            })
        }
    }

    const removeFile = () => {
        setFileUpload(null)
        if (fileInputRef.current) {
            fileInputRef.current.value = ""
        }
    }

    const handleSelectIssue = (issueData: SelectedIssueData) => {
        setSelectedIssueData(issueData)
        setError(null)
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError(null)

        // Validation
        if (!selectedIssueData) {
            setError("Please select an issue category")
            return
        }

        if (!formData.shortDesc.trim()) {
            setError("Issue description is required")
            return
        }

        try {
            setLoading(true)

            // Prepare the payload
            const payload = {
                issue_type: "GRIEVANCE",
                issue_category_code: selectedIssueData.issue.enum,
                category: selectedIssueData.mainCategory,
                sub_category: selectedIssueData.subcategory,
                category_enum: selectedIssueData.issue.enum,
                short_desc: formData.shortDesc,
                long_desc: formData.longDesc,
                additional_desc_url: fileUpload?.url || null,
                additional_desc_content_type: fileUpload?.contentType || null,
                expected_response_time: formData.expectedResponseTime,
                expected_resolution_time: formData.expectedResolutionTime,
                rating: formData.rating,
                external_ref_id: formData.externalRefId || null,
            }

            // Send to your backend API endpoint
            const response = await fetch("http://localhost:8081/issue/create", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            })

            if (!response.ok) {
                throw new Error(`Failed to create issue: ${response.statusText}`)
            }

            const result = await response.json()
            setSuccess(true)

            // Reset form
            setFormData({
                shortDesc: "",
                longDesc: "",
                rating: "THUMBS-UP",
                expectedResponseTime: "PT1H",
                expectedResolutionTime: "P1D",
                externalRefId: "",
            })
            setSelectedIssueData(null)
            removeFile()

            // Optional: Redirect after success
            setTimeout(() => {
                window.location.href = `/issues/update/${result.issue_id || ""}` || "/issues"
            }, 2000)
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to create issue")
            console.error("Error creating issue:", err)
        } finally {
            setLoading(false)
        }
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
                        <h2 className="text-sm font-semibold">Create New Issue</h2>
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
                            <h1 className="text-lg font-semibold md:text-2xl">Create New Issue</h1>
                        </div>
                    </div>

                    {success && (
                        <Alert>
                            <div className="flex items-center gap-2">
                                <div className="h-4 w-4 rounded-full bg-green-500" />
                                <AlertDescription>
                                    Issue created successfully! Redirecting...
                                </AlertDescription>
                            </div>
                        </Alert>
                    )}

                    <div className="grid gap-6">
                        {/* Issue Category Selection */}
                        <IssueCategoryForm onSelectIssue={handleSelectIssue} />

                        {/* Issue Details Form */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Issue Details</CardTitle>
                                <CardDescription>
                                    Provide information about the issue and the complainant
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    {error && (
                                        <Alert variant="destructive">
                                            <AlertCircle className="h-4 w-4" />
                                            <AlertDescription>{error}</AlertDescription>
                                        </Alert>
                                    )}

                                    {/* Issue Description */}
                                    <div className="space-y-4">
                                        <h3 className="text-sm font-semibold">Issue Description</h3>

                                        <div className="space-y-2">
                                            <Label htmlFor="shortDesc">
                                                Short Description <span className="text-destructive">*</span>
                                            </Label>
                                            <Input
                                                id="shortDesc"
                                                name="shortDesc"
                                                placeholder="Brief description of the issue"
                                                value={formData.shortDesc}
                                                onChange={handleInputChange}
                                                required
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="longDesc">Detailed Description</Label>
                                            <Textarea
                                                id="longDesc"
                                                name="longDesc"
                                                placeholder="Provide additional details about the issue..."
                                                value={formData.longDesc}
                                                onChange={handleInputChange}
                                                rows={5}
                                            />
                                        </div>
                                    </div>

                                    {/* Issue Details */}
                                    <div className="space-y-4">
                                        <h3 className="text-sm font-semibold">Issue Details</h3>

                                        <div className="grid gap-4 md:grid-cols-2">
                                            <div className="space-y-2">
                                                <Label htmlFor="rating">
                                                    Rating <span className="text-destructive">*</span>
                                                </Label>
                                                <Select value={formData.rating} onValueChange={(value) => handleSelectChange("rating", value)}>
                                                    <SelectTrigger id="rating">
                                                        <SelectValue placeholder="Select rating" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="THUMBS-UP">👍 Thumbs Up</SelectItem>
                                                        <SelectItem value="THUMBS-DOWN">👎 Thumbs Down</SelectItem>
                                                        <SelectItem value="NEUTRAL">😐 Neutral</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="externalRefId">External Reference ID</Label>
                                                <Input
                                                    id="externalRefId"
                                                    name="externalRefId"
                                                    placeholder="EXT-2024-001 (optional)"
                                                    value={formData.externalRefId}
                                                    onChange={handleInputChange}
                                                />
                                            </div>
                                        </div>

                                        <div className="grid gap-4 md:grid-cols-2">
                                            <div className="space-y-2">
                                                <Label htmlFor="expectedResponseTime">
                                                    Expected Response Time <span className="text-destructive">*</span>
                                                </Label>
                                                <Select value={formData.expectedResponseTime} onValueChange={(value) => handleSelectChange("expectedResponseTime", value)}>
                                                    <SelectTrigger id="expectedResponseTime">
                                                        <SelectValue placeholder="Select response time" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="PT1H">1 Hour</SelectItem>
                                                        <SelectItem value="PT4H">4 Hours</SelectItem>
                                                        <SelectItem value="PT24H">24 Hours</SelectItem>
                                                        <SelectItem value="P1D">1 Day</SelectItem>
                                                        <SelectItem value="P2D">2 Days</SelectItem>
                                                        <SelectItem value="P7D">7 Days</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="expectedResolutionTime">
                                                    Expected Resolution Time <span className="text-destructive">*</span>
                                                </Label>
                                                <Select value={formData.expectedResolutionTime} onValueChange={(value) => handleSelectChange("expectedResolutionTime", value)}>
                                                    <SelectTrigger id="expectedResolutionTime">
                                                        <SelectValue placeholder="Select resolution time" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="P1D">1 Day</SelectItem>
                                                        <SelectItem value="P3D">3 Days</SelectItem>
                                                        <SelectItem value="P7D">7 Days</SelectItem>
                                                        <SelectItem value="P14D">14 Days</SelectItem>
                                                        <SelectItem value="P30D">30 Days</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Admin Role */}
                                    <div className="space-y-4">
                                        <h3 className="text-sm font-semibold">Admin Information</h3>
                                    </div>

                                    {/* File Upload - Screenshot */}
                                    <div className="space-y-4">
                                        <h3 className="text-sm font-semibold">Supporting Documents</h3>

                                        <div className="space-y-2">
                                            <Label htmlFor="fileUpload">Upload Screenshot or Document</Label>
                                            <div className="flex gap-2">
                                                <input
                                                    ref={fileInputRef}
                                                    id="fileUpload"
                                                    type="file"
                                                    onChange={handleFileUpload}
                                                    accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                                                    className="hidden"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={() => fileInputRef.current?.click()}
                                                    className="gap-2"
                                                >
                                                    <Upload className="h-4 w-4" />
                                                    Choose File
                                                </Button>
                                                {fileUpload && (
                                                    <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-md flex-1">
                                                        <span className="text-sm text-gray-600 flex-1">
                                                            {fileUpload.file.name}
                                                        </span>
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={removeFile}
                                                        >
                                                            <X className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>
                                            <p className="text-xs text-gray-500">
                                                Supported formats: PDF, PNG, JPG, JPEG, DOC, DOCX (Max 10MB)
                                            </p>
                                        </div>

                                        {fileUpload && (
                                            <Alert>
                                                <AlertDescription>
                                                    <strong>File selected:</strong> {fileUpload.file.name} ({(fileUpload.file.size / 1024).toFixed(2)} KB)
                                                </AlertDescription>
                                            </Alert>
                                        )}
                                    </div>

                                    {/* Selected Issue Summary */}
                                    {selectedIssueData && (
                                        <Alert>
                                            <AlertDescription>
                                                <strong>Selected Issue:</strong> {selectedIssueData.issue.category}{" "}
                                                ({selectedIssueData.issue.enum})
                                            </AlertDescription>
                                        </Alert>
                                    )}

                                    {/* Submit Button */}
                                    <div className="flex gap-2 pt-4">
                                        <Button
                                            type="submit"
                                            disabled={loading || !selectedIssueData}
                                        >
                                            {loading ? "Creating..." : "Create Issue"}
                                        </Button>
                                        <Button variant="outline" asChild>
                                            <Link href="/issues">Cancel</Link>
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                </main>
            </SidebarInset>
        </div>
    )
}
