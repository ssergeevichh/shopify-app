import {
  reactExtension,
  Banner,
  useCustomer,
  Text,
  BlockStack,
} from "@shopify/ui-extensions-react/checkout";

function App() {
  const customer = useCustomer();
  return (
    <>
      <BlockStack spacing="tight">
        {customer && (
          <>
            {customer.ordersCount === 0 && (
              <Banner status="info">
                <Text>
                  Вітаємо з першою покупкою! Ви отримуєте -10% 🎉
                </Text>
              </Banner>
            )}
            {customer.acceptsEmailMarketing && (
              <Banner status="info">
                <Text>
                  Дякуємо, що підписані на розсилку! Ви отримали безкоштовну доставку 🚚
                </Text>
              </Banner>
            )}
          </>
        )}
      </BlockStack>
    </>
  );
}

export default reactExtension("purchase.checkout.block.render", () => <App />);