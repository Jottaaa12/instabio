import { Sidebar } from '../../components/dashboard/Sidebar'
import { MobilePreview } from '../../components/dashboard/MobilePreview'
import { MobileHeader } from '../../components/dashboard/MobileHeader'
import { PreviewProvider } from './PreviewContext'

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <PreviewProvider>
            <div className="min-h-screen bg-black text-white flex flex-col lg:flex-row">
                <MobileHeader />
                <Sidebar />
                <main className="flex-1 min-w-0 overflow-y-auto">
                    <div className="max-w-4xl mx-auto p-4 md:p-8">
                        {children}
                    </div>
                </main>
                <MobilePreview />
            </div>
        </PreviewProvider>
    )
}
