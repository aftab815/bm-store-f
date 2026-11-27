import PolicyPage from "@/components/PolicyPage";

export const metadata = { title: "Cookie & Storage Policy | BM Solicitor", description: "How the BM Solicitor website uses browser storage and cookies." };
const sections = [
    { title: "What this site stores", body: ["The storefront uses browser local storage for functions such as the shopping cart, locally saved order-tracking access and admin session state. This is browser storage rather than a marketing cookie and may be needed for the feature you choose to use."] },
    { title: "Cookies and similar technologies", body: ["Hosting, security or database services may use strictly necessary technical storage to deliver and protect the site. The storefront code currently does not include an advertising or analytics tag. If optional analytics, personalisation or advertising tools are introduced, this notice and the site’s consent choices should be updated before they are enabled, especially for UK visitors."] },
    { title: "Manage browser storage", body: ["You can clear site data through your browser settings. Clearing local storage may remove your cart or locally saved order access and may sign you out of the admin dashboard."] },
    { title: "Contact", body: ["For questions about cookies, browser storage or privacy, email info@bmsolicitor.co."] },
];
export default function CookiesPage() { return <PolicyPage title="Cookie & storage policy" intro="A plain-language explanation of the small amount of browser storage used to make store features work." sections={sections} /> }
