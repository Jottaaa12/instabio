import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { createSubscription, getOrCreateCustomer, getSubscriptionPaymentUrl } from '@/lib/asaas'

export async function POST(request: Request) {
    try {
        const cookieStore = await cookies()

        const supabase = createServerClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            {
                cookies: {
                    getAll() {
                        return cookieStore.getAll()
                    },
                    setAll(cookiesToSet) {
                        try {
                            cookiesToSet.forEach(({ name, value, options }) =>
                                cookieStore.set(name, value, options)
                            )
                        } catch {
                            // The `setAll` method was called from a Server Component.
                            // This can be ignored if you have middleware refreshing
                            // user sessions.
                        }
                    },
                },
            }
        )

        // 1. Auth Check
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // 2. Get User Profile to check existing Asaas ID
        const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single()

        let asaasCustomerId = profile?.asaas_customer_id

        // 3. Create Asaas Customer if needed
        if (!asaasCustomerId) {
            const asaasCustomer = await getOrCreateCustomer({
                id: user.id,
                name: profile?.display_name || user.email || 'Usuário',
                email: user.email!,
                // cpf: profile.cpf // If we had it
            })

            asaasCustomerId = asaasCustomer.id

            // Save to DB
            await supabase
                .from('profiles')
                .update({ asaas_customer_id: asaasCustomerId })
                .eq('id', user.id)
        }

        // 4. Create Subscription
        // TODO: Check if already has active subscription to avoid duplicates?
        // For now, create a new one (Stripe Checkout logic usually creates a session, here we create a sub).
        const subscription = await createSubscription(asaasCustomerId)

        // 5. Get Payment URL
        const paymentUrl = await getSubscriptionPaymentUrl(subscription.id)

        if (!paymentUrl) {
            throw new Error('Could not generate payment URL')
        }

        return NextResponse.json({ url: paymentUrl })

    } catch (error: any) {
        console.error('Checkout API Error:', error)
        return NextResponse.json({ error: error.message || 'Internal Error' }, { status: 500 })
    }
}
