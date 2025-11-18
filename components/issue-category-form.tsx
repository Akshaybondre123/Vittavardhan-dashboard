"use client"

import { useState, useEffect } from "react"
import { ChevronRight, AlertCircle } from "lucide-react"

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
    IssueCategories,
    IssueOption,
    fetchIssueCategories,
    getMainCategories,
    getSubcategories,
    getIssueOptions,
    formatCategoryName,
    formatSubcategoryName,
} from "@/lib/issue-categories"

interface IssueCategoryFormProps {
    onSelectIssue?: (selectedIssue: {
        mainCategory: string
        subcategory: string
        issue: IssueOption
    }) => void
}

export function IssueCategoryForm({ onSelectIssue }: IssueCategoryFormProps) {
    const [categories, setCategories] = useState<IssueCategories | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const [selectedMainCategory, setSelectedMainCategory] = useState<string>("")
    const [selectedSubcategory, setSelectedSubcategory] = useState<string>("")
    const [selectedIssue, setSelectedIssue] = useState<IssueOption | null>(null)

    // Fetch categories on mount
    useEffect(() => {
        const loadCategories = async () => {
            try {
                setLoading(true)
                setError(null)
                const data = await fetchIssueCategories()
                setCategories(data)
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Failed to load issue categories"
                )
                console.error("Error loading categories:", err)
            } finally {
                setLoading(false)
            }
        }

        loadCategories()
    }, [])

    // Reset subcategory and issue when main category changes
    useEffect(() => {
        setSelectedSubcategory("")
        setSelectedIssue(null)
    }, [selectedMainCategory])

    // Reset issue when subcategory changes
    useEffect(() => {
        setSelectedIssue(null)
    }, [selectedSubcategory])

    // Notify parent when issue is selected
    useEffect(() => {
        if (selectedIssue && selectedMainCategory && selectedSubcategory) {
            onSelectIssue?.({
                mainCategory: selectedMainCategory,
                subcategory: selectedSubcategory,
                issue: selectedIssue,
            })
        }
    }, [selectedIssue, selectedMainCategory, selectedSubcategory])

    if (loading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Issue Category Selection</CardTitle>
                    <CardDescription>Loading available issue categories...</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-center py-8">
                        <div className="text-center">
                            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mb-4" />
                            <p className="text-sm text-muted-foreground">Loading categories...</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        )
    }

    if (error || !categories) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Issue Category Selection</CardTitle>
                </CardHeader>
                <CardContent>
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                            {error || "Failed to load issue categories"}
                        </AlertDescription>
                    </Alert>
                </CardContent>
            </Card>
        )
    }

    const mainCategories = getMainCategories(categories)
    const subcategories = selectedMainCategory
        ? getSubcategories(categories, selectedMainCategory)
        : []
    const issues = selectedMainCategory && selectedSubcategory
        ? getIssueOptions(categories, selectedMainCategory, selectedSubcategory)
        : []

    return (
        <Card>
            <CardHeader>
                <CardTitle>Issue Category Selection</CardTitle>
                <CardDescription>
                    Select the issue category, subcategory, and specific issue from the available options
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-6">
                    {/* Main Category Select */}
                    <div className="space-y-2">
                        <label htmlFor="main-category" className="text-sm font-medium">
                            Issue Category <span className="text-destructive">*</span>
                        </label>
                        <Select value={selectedMainCategory} onValueChange={setSelectedMainCategory}>
                            <SelectTrigger id="main-category">
                                <SelectValue placeholder="Select a category..." />
                            </SelectTrigger>
                            <SelectContent>
                                {mainCategories.map((category) => (
                                    <SelectItem key={category} value={category}>
                                        {formatCategoryName(category)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Subcategory Select */}
                    {selectedMainCategory && (
                        <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                            <label htmlFor="subcategory" className="text-sm font-medium">
                                Issue Sub-category <span className="text-destructive">*</span>
                            </label>
                            <Select value={selectedSubcategory} onValueChange={setSelectedSubcategory}>
                                <SelectTrigger id="subcategory">
                                    <SelectValue placeholder="Select a sub-category..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {subcategories.map((subcategory) => (
                                        <SelectItem key={subcategory} value={subcategory}>
                                            {formatSubcategoryName(subcategory)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    {/* Issue Select */}
                    {selectedSubcategory && (
                        <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                            <label htmlFor="issue" className="text-sm font-medium">
                                Issue Type <span className="text-destructive">*</span>
                            </label>
                            <Select
                                value={selectedIssue?.enum || ""}
                                onValueChange={(enumValue) => {
                                    const issue = issues.find((i) => i.enum === enumValue)
                                    if (issue) {
                                        setSelectedIssue(issue)
                                    }
                                }}
                            >
                                <SelectTrigger id="issue">
                                    <SelectValue placeholder="Select an issue..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {issues.map((issue) => (
                                        <SelectItem key={issue.enum} value={issue.enum}>
                                            <div className="flex flex-col">
                                                <span>{issue.category}</span>
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    {/* Selected Issue Details */}
                    {selectedIssue && (
                        <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                            <div className="rounded-lg bg-muted p-4">
                                <div className="flex items-start gap-3">
                                    <div className="mt-0.5">
                                        <ChevronRight className="h-4 w-4 text-primary" />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-medium text-sm mb-1">{selectedIssue.category}</h4>
                                        {selectedIssue.description && (
                                            <p className="text-sm text-muted-foreground">
                                                {selectedIssue.description}
                                            </p>
                                        )}
                                        <div className="mt-2 flex items-center gap-2">
                                            <code className="text-xs bg-background px-2 py-1 rounded">
                                                {selectedIssue.enum}
                                            </code>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Summary */}
                    {selectedIssue && (
                        <div className="space-y-2 pt-4 border-t">
                            <h4 className="text-sm font-medium">Summary</h4>
                            <div className="text-sm text-muted-foreground space-y-1">
                                <p>
                                    <strong>Category:</strong> {formatCategoryName(selectedMainCategory)}
                                </p>
                                <p>
                                    <strong>Sub-category:</strong> {formatSubcategoryName(selectedSubcategory)}
                                </p>
                                <p>
                                    <strong>Issue:</strong> {selectedIssue.category}
                                </p>
                                <p>
                                    <strong>Code:</strong> {selectedIssue.enum}
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}
