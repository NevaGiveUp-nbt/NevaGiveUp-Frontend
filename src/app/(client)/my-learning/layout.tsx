import { PlaylistProvider } from "@/components/client/my-learning/playlist-provider";

export default function Layout({ children }: { children: React.ReactNode }) {
    return <PlaylistProvider>{children}</PlaylistProvider>;
}
