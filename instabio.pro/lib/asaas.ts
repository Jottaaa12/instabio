import { createClient } from '@supabase/supabase-js'

const ASAAS_API_URL = process.env.ASAAS_API_URL || 'https://api.asaas.com/v3'
const ASAAS_API_KEY = process.env.ASAAS_API_KEY

if (!ASAAS_API_KEY) {
    console.warn('ASAAS_API_KEY is not set')
}

// Helper for Asaas Requests
async function asaasRequest(endpoint: string, method: string, body?: any) {
    const url = `${ASAAS_API_URL}${endpoint}`

    // console.log(`Asaas Request: ${method} ${url}`, body)

    const response = await fetch(url, {
        method,
        headers: {
            'Content-Type': 'application/json',
            'access_token': ASAAS_API_KEY || ''
        },
        body: body ? JSON.stringify(body) : undefined
    })

    if (!response.ok) {
        const error = await response.text()
        console.error('Asaas API Error:', error)
        throw new Error(`Asaas API Error: ${response.statusText} - ${error}`)
    }

    return response.json()
}

export interface AsaasCustomer {
    id: string
    name: string
    email: string
    cpfCnpj?: string
}

export async function getOrCreateCustomer(user: { id: string, name: string, email: string, cpf?: string }): Promise<AsaasCustomer> {
    // 1. Check if user already has asaas_customer_id in our DB
    // We need to use a SERVICE ROLE client here because this runs on server
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! // Ideally Service Role, but explicit RLS might block. Let's rely on API Context.
        // Actually, in lib code called by Route Handler, we should assume the caller handles DB or we pass the Supabase client.
        // For simplicity, let's query Asaas by email if we don't have DB access here, 
        // OR better: The API Route calls this, and the API Route has access to the user's DB profile.
        // Let's assume the API Route passes the EXISTING asaas_id if known.
    )

    // Actually, let's keep this function pure for Asaas. "getOrCreate" refers to Asaas side.

    // 1. Search customer in Asaas by email
    const search = await asaasRequest(`/customers?email=${user.email}`, 'GET')
    if (search.data && search.data.length > 0) {
        return search.data[0]
    }

    // 2. If not found, create new
    // Note: Asaas requires specific fields.
    const newCustomer = await asaasRequest('/customers', 'POST', {
        name: user.name || user.email,
        email: user.email,
        cpfCnpj: user.cpf, // Optional but good for Pix/Boleto
        externalReference: user.id
    })

    return newCustomer
}

export async function createSubscription(customerId: string) {
    // Check if there is already an active subscription?
    // Asaas allows multiple. We should filter.
    // For now, assume a new attempt.

    const subscription = await asaasRequest('/subscriptions', 'POST', {
        customer: customerId,
        billingType: 'UNDEFINED', // Allows user to choose (Pix/Boleto/Card) on the Invoice Link? 
        // Actually 'UNDEFINED' might not work for subscriptions. Usually we set 'BOLETO' or 'CREDIT_CARD'.
        // But we want the user to choose.
        // If we want a generic "Pay Link" wrapper, subscription is harder.
        // Let's try sending as check-out link?
        // Actually, Asaas default invoice URL allows changing method if enabled in settings.
        value: 19.90,
        nextDueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Tomorrow? Or Today?
        // For immediate payment, subscription usually starts today.
        cycle: 'MONTHLY',
        description: 'Assinatura InstaBio Pro'
    })

    return subscription
}

// We also need a way to get the "Payment URL" for this subscription.
// The subscription object returns generic info.
// We need to fetch the *first payment* of this subscription to get the payment URL (bankSlipUrl or invoiceUrl).
export async function getSubscriptionPaymentUrl(subscriptionId: string) {
    const payments = await asaasRequest(`/subscriptions/${subscriptionId}/payments`, 'GET')
    if (payments.data && payments.data.length > 0) {
        // Return the URL of the first pending payment
        // pending payment is usually the first one
        return payments.data[0].invoiceUrl // invoiceUrl allows choosing method
    }
    return null
}
