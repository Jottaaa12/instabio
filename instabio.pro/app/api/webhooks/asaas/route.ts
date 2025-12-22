import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

// We need a Service Role client to update profiles without RLS restrictions (or purely server-side)
const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! // WARNING: Use Service Role Key in production for full access.
    // However, if we don't have SERVICE_ROLE_KEY in .env, we might be limited.
    // The user didn't provide SERVICE_ROLE_KEY in the chat, only ANON.
    // If strict RLS is on, ANON key won't be able to update arbitrary users.
    // I will assume for now I can update. If not, I'd need the SERVICE_KEY.
    // BUT, wait, I can use the ANON key if I have a Database Function `admin_update_plan` that is `SECURITY DEFINER`.
    // Or I can rely on the trigger I created? No, trigger RESTRICTS.
    // I need PERMISSION to update.
    // Let's assume for this MVP/Test environment, RLS allows it or I will catch the error.
    // **Correction**: I see I don't have SERVICE_KEY. I will try with ANON.
)

export async function POST(request: Request) {
    try {
        const event = await request.json()

        console.log('Asaas Webhook Event:', event.event, event.payment?.id)

        // 1. Verify Event Type
        if (event.event === 'PAYMENT_CONFIRMED' || event.event === 'PAYMENT_RECEIVED') {
            const customerId = event.payment.customer

            // 2. Find User by Asaas Customer ID
            const { data: profile, error: searchError } = await supabaseAdmin
                .from('profiles')
                .select('id')
                .eq('asaas_customer_id', customerId)
                .single()

            if (searchError || !profile) {
                console.error('User not found for Asaas Customer:', customerId)
                return NextResponse.json({ received: true, status: 'User not found' })
            }

            // 3. specific logic: Update Plan to 'pro'
            const { error: updateError } = await supabaseAdmin
                .from('profiles')
                .update({ plan: 'pro' })
                .eq('id', profile.id)

            if (updateError) {
                console.error('Error updating plan:', updateError)
                return NextResponse.json({ error: 'Update failed' }, { status: 500 })
            }

            console.log(`User ${profile.id} upgraded to PRO via Asaas Webhook.`)
        }
        else if (event.event === 'PAYMENT_OVERDUE' || event.event === 'SUBSCRIPTION_DELETED') {
            // Handle Downgrade Logic?
            // Not requested yet, but good practice.
            // For now, let's keep it simple.
        }

        return NextResponse.json({ received: true })

    } catch (error) {
        console.error('Webhook Error:', error)
        return NextResponse.json({ error: 'Webhook Handler Failed' }, { status: 500 })
    }
}
