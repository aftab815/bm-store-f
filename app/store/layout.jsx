import StoreLayout from "@/components/store/StoreLayout";

export const metadata = {
    title: "BM Solicitor - Store Dashboard",
    description: "BM Solicitor store dashboard",
};

export default function RootAdminLayout({ children }) {

    return (
        <>
            <StoreLayout>
                {children}
            </StoreLayout>
        </>
    );
}
