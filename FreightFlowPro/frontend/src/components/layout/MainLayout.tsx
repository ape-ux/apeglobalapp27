import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import Sidebar from './Sidebar';
import Header from './Header';
import { AIChatPanel } from '../chat';
import { Button } from '../ui/button';

export default function MainLayout() {
    const [isChatOpen, setIsChatOpen] = useState(false);

    return (
        <div className="min-h-screen bg-gray-50">
            <Sidebar />
            <div className="lg:ml-64">
                <Header />
                <main className="p-6">
                    <Outlet />
                </main>
            </div>

            {/* AI Chat FAB */}
            {!isChatOpen && (
                <Button
                    onClick={() => setIsChatOpen(true)}
                    className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg bg-primary hover:bg-primary/90 z-40"
                >
                    <MessageSquare className="h-6 w-6" />
                </Button>
            )}

            {/* AI Chat Panel */}
            <AIChatPanel
                isOpen={isChatOpen}
                onClose={() => setIsChatOpen(false)}
            />
        </div>
    );
}
