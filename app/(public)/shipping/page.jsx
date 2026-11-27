import PolicyPage from "@/components/PolicyPage";

export const metadata = { title: "Shipping | BM Solicitor", description: "Delivery information for BM Solicitor orders." };
const sections = [
    { title: "Destinations and delivery options", body: ["The destinations we can serve and the delivery options available for a particular order are shown during checkout. A destination is not confirmed as available until checkout accepts the order."] },
    { title: "Costs and estimated delivery", body: ["Any delivery charge and estimated delivery date should be displayed before you submit your order. Estimates can vary by destination, item availability and carrier. Please check the order confirmation for the details that apply to your purchase."] },
    { title: "Processing and tracking", body: ["After an order is accepted, we prepare it for dispatch and send available order updates to the email or phone details provided. You can also use the My Orders page to review order status. Tracking information is provided when available from the carrier."] },
    { title: "Delays and missed deliveries", body: ["If we learn that an order cannot ship by the promised date, we will contact you about the delay and the options available, including cancellation and a refund where required. If a parcel appears lost or delivered incorrectly, contact info@bmsolicitor.co with your order number."] },
    { title: "Address accuracy and customs", body: ["Please check the delivery address carefully before submitting an order. For cross-border deliveries, duties, import taxes or customs charges may apply depending on destination and checkout disclosures. Responsibility for those charges will be explained before purchase where applicable."] },
];
export default function ShippingPage() { return <PolicyPage title="Shipping information" intro="Delivery options and costs depend on the destination and are confirmed with each order." sections={sections} /> }
