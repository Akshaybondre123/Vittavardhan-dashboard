// Types for issue categories
export interface IssueOption {
    category: string
    description: string
    enum: string
}

export interface IssueSubcategory {
    [subcategory: string]: IssueOption[]
}

export interface IssueCategory {
    [category: string]: IssueSubcategory
}

export interface IssueCategories {
    [mainCategory: string]: IssueSubcategory
}

// Fetch issue categories from the endpoint
export async function fetchIssueCategories(): Promise<IssueCategories> {
    try {
        const response = await fetch('http://localhost:8081/issue-categories')

        if (!response.ok) {
            throw new Error(`Failed to fetch issue categories: ${response.status}`)
        }

        const data: IssueCategories = await response.json()
        return data
    } catch (error) {
        console.error('Error fetching issue categories:', error)
        throw error
    }
}

// Get main categories (e.g., FULFILLMENT, ORDER_GENERIC, PAYMENT)
export function getMainCategories(categories: IssueCategories): string[] {
    return Object.keys(categories).sort()
}

// Get subcategories for a main category (e.g., DISBURSEMENT, CIBIL_RELATED)
export function getSubcategories(
    categories: IssueCategories,
    mainCategory: string
): string[] {
    if (!categories[mainCategory]) {
        return []
    }
    return Object.keys(categories[mainCategory]).sort()
}

// Get issue options for a specific subcategory
export function getIssueOptions(
    categories: IssueCategories,
    mainCategory: string,
    subcategory: string
): IssueOption[] {
    if (!categories[mainCategory]?.[subcategory]) {
        return []
    }
    return categories[mainCategory][subcategory]
}

// Format main category name for display (e.g., FULFILLMENT -> Fulfillment)
export function formatCategoryName(name: string): string {
    return name
        .split('_')
        .map(word => word.charAt(0) + word.slice(1).toLowerCase())
        .join(' ')
}

// Format subcategory name for display (e.g., DISBURSEMENT -> Disbursement)
export function formatSubcategoryName(name: string): string {
    return formatCategoryName(name)
}
