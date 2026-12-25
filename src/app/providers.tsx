'use client'

import { CartSync } from '@/components/client/CartSync';
import { isServer, MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { useState } from 'react'
import { toast } from 'sonner';

function makeQueryClient() {
    const onError = (error: unknown) => {
        const e = error as { status?: number; message?: string };
        if (e?.status === 401) return; // 401 đã xử lý ở interceptor (signOut)
        toast.error(e?.message || "Có lỗi xảy ra");
    };
    return new QueryClient({
        queryCache: new QueryCache({ onError }),
        mutationCache: new MutationCache({
            onError: (error, _variables, _onMutateResult, mutation) => {
                if (mutation.options.onError) return;
                onError(error);
            },
        }),
        defaultOptions: {
            queries: {
                // Trong Next.js, thường ta muốn đặt staleTime > 0 
                // để tránh việc client fetch lại dữ liệu ngay lập tức sau khi server vừa fetch xong.
                staleTime: 60 * 1000,
            },
        },
    })
}

let browserQueryClient: QueryClient | undefined = undefined

function getQueryClient() {
    if (isServer) {
        // Server: Luôn tạo một client mới cho mỗi request
        return makeQueryClient()
    } else {
        // Browser: Tạo một client nếu chưa có, dùng lại nếu đã có
        if (!browserQueryClient) browserQueryClient = makeQueryClient()
        return browserQueryClient
    }
}

export default function Providers({ children }: { children: React.ReactNode }) {
    const queryClient = getQueryClient()

    return (
        <QueryClientProvider client={queryClient}>
            <CartSync />
            {children}
            <ReactQueryDevtools initialIsOpen={false} />
        </QueryClientProvider>
    )
}
