import { useEffect, useState } from "react";
import {
  Banner,
  BlockStack,
  Text,
  reactExtension,
  useApi,
} from "@shopify/ui-extensions-react/checkout";

const TYPE = "promise_list";
const HANDLE = "default";
const DEFAULT_VALUES = {
  title: "Why shop with us",
  promise_one: "Free shipping",
  promise_two: "Fast delivery",
  promise_three: "30-day returns",
};

const PROMISE_QUERY = `#graphql
  query CheckoutPromises($handle: MetaobjectHandleInput!) {
    metaobject(handle: $handle) {
      fields {
        key
        value
      }
    }
  }
`;

function Extension() {
  const { query } = useApi();
  const [values, setValues] = useState(DEFAULT_VALUES);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const result = await query(PROMISE_QUERY, {
          variables: { handle: { type: TYPE, handle: HANDLE } },
        });
        if (cancelled) return;
        const payload =
          /** @type {{ data?: { metaobject?: { fields?: { key?: string; value?: string }[] } } }} */ (
            result || {}
          );
        const fields = payload.data?.metaobject?.fields || [];
        const map = Object.fromEntries(
          fields.map((field) => [field.key, field.value]),
        );
        setValues({
          title: map.title || DEFAULT_VALUES.title,
          promise_one: map.promise_one || DEFAULT_VALUES.promise_one,
          promise_two: map.promise_two || DEFAULT_VALUES.promise_two,
          promise_three: map.promise_three || DEFAULT_VALUES.promise_three,
        });
      } catch (err) {
        if (!cancelled) {
          setError(true);
          setValues(DEFAULT_VALUES);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [query]);

  if (loading && !values) {
    return null;
  }

  return (
    <BlockStack spacing="base">
      {error && (
        <Banner status="critical">We could not load our promises.</Banner>
      )}
      <Text>{values.title}</Text>
      <BlockStack spacing="tight">
        {[values.promise_one, values.promise_two, values.promise_three].map(
          (promise, index) => (
            <Text key={index}>• {promise}</Text>
          ),
        )}
      </BlockStack>
    </BlockStack>
  );
}

export default reactExtension("purchase.checkout.block.render", () => (
  <Extension />
));
