import {
  Form,
  useActionData,
  useLoaderData,
  useNavigation,
  useRouteError,
} from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";

const TYPE = "promise_list";
const HANDLE = "default";
const DEFAULT_VALUES = {
  title: "Why shop with us",
  promise_one: "Free shipping",
  promise_two: "Fast delivery",
  promise_three: "30-day returns",
};

const GET_DEFINITION_QUERY = `#graphql
  query GetPromiseDefinition($type: String!) {
    definition: metaobjectDefinitionByType(type: $type) {
      id
    }
  }
`;

const GET_PROMISES_QUERY = `#graphql
  query GetPromiseList($handle: MetaobjectHandleInput!) {
    metaobject: metaobjectByHandle(handle: $handle) {
      id
      fields {
        key
        value
      }
    }
  }
`;

const UPSERT_PROMISES_MUTATION = `#graphql
  mutation UpsertPromiseList(
    $handle: MetaobjectHandleInput!
    $metaobject: MetaobjectUpsertInput!
  ) {
    metaobjectUpsert(handle: $handle, metaobject: $metaobject) {
      metaobject {
        id
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const CREATE_DEFINITION_MUTATION = `#graphql
  mutation CreatePromiseDefinition(
    $definition: MetaobjectDefinitionCreateInput!
  ) {
    metaobjectDefinitionCreate(definition: $definition) {
      metaobjectDefinition {
        id
      }
      userErrors {
        field
        message
      }
    }
  }
`;

export const loader = async ({ request }) => {
  const { admin } = await authenticate.admin(request);
  const response = await admin.graphql(GET_PROMISES_QUERY, {
    variables: { handle: { type: TYPE, handle: HANDLE } },
  });
  const json = await response.json();
  const fields = json?.data?.metaobject?.fields || [];
  const values = fields.reduce(
    (acc, field) => ({ ...acc, [field.key]: field.value }),
    {},
  );

  return {
    values: {
      ...DEFAULT_VALUES,
      ...values,
    },
  };
};

async function ensureDefinition(admin) {
  const definitionResponse = await admin.graphql(GET_DEFINITION_QUERY, {
    variables: { type: TYPE },
  });
  const definitionJson = await definitionResponse.json();

  if (definitionJson?.data?.definition?.id) {
    return { ok: true, userErrors: [] };
  }

  const createResponse = await admin.graphql(CREATE_DEFINITION_MUTATION, {
    variables: {
      definition: {
        name: "Promise list",
        type: TYPE,
        displayNameKey: "title",
        access: {
          storefront: "PUBLIC_READ",
        },
        fieldDefinitions: [
          {
            key: "title",
            name: "Title",
            required: true,
            type: "single_line_text_field",
          },
          {
            key: "promise_one",
            name: "Promise one",
            required: true,
            type: "single_line_text_field",
          },
          {
            key: "promise_two",
            name: "Promise two",
            required: true,
            type: "single_line_text_field",
          },
          {
            key: "promise_three",
            name: "Promise three",
            required: true,
            type: "single_line_text_field",
          },
        ],
      },
    },
  });
  const createJson = await createResponse.json();
  const creationErrors =
    createJson?.data?.metaobjectDefinitionCreate?.userErrors || [];

  return {
    ok:
      creationErrors.length === 0 &&
      Boolean(
        createJson?.data?.metaobjectDefinitionCreate?.metaobjectDefinition?.id,
      ),
    userErrors: creationErrors,
  };
}

export const action = async ({ request }) => {
  const { admin } = await authenticate.admin(request);
  const form = await request.formData();
  const title = form.get("title")?.toString().trim() || DEFAULT_VALUES.title;
  const promise_one =
    form.get("promise_one")?.toString().trim() || DEFAULT_VALUES.promise_one;
  const promise_two =
    form.get("promise_two")?.toString().trim() || DEFAULT_VALUES.promise_two;
  const promise_three =
    form.get("promise_three")?.toString().trim() || DEFAULT_VALUES.promise_three;

  const definitionResult = await ensureDefinition(admin);
  if (!definitionResult.ok) {
    return {
      values: {
        title,
        promise_one,
        promise_two,
        promise_three,
      },
      userErrors: definitionResult.userErrors,
      saved: false,
    };
  }

  const mutationResponse = await admin.graphql(UPSERT_PROMISES_MUTATION, {
    variables: {
      handle: { type: TYPE, handle: HANDLE },
      metaobject: {
        handle: HANDLE,
        fields: [
          { key: "title", value: title },
          { key: "promise_one", value: promise_one },
          { key: "promise_two", value: promise_two },
          { key: "promise_three", value: promise_three },
        ],
      },
    },
  });

  const mutationJson = await mutationResponse.json();
  const userErrors = mutationJson?.data?.metaobjectUpsert?.userErrors || [];

  return {
    values: {
      title,
      promise_one,
      promise_two,
      promise_three,
    },
    userErrors,
    saved: userErrors.length === 0,
  };
};

export default function PromisesPage() {
  const { values: loaderValues } = useLoaderData();
  const actionData = useActionData();
  const navigation = useNavigation();
  const values = actionData?.values || loaderValues;
  const isSaving = navigation.state === "submitting";
  const saved = actionData?.saved;
  const userErrors = actionData?.userErrors || [];

  return (
    <s-page heading="Promises">
      <s-section>
        <Form method="post">
          <s-stack direction="block" gap="base">
            <s-text-field
              name="title"
              label="Title"
              value={values.title}
              required
            ></s-text-field>
            <s-text-field
              name="promise_one"
              label="Promise one"
              value={values.promise_one}
              required
            ></s-text-field>
            <s-text-field
              name="promise_two"
              label="Promise two"
              value={values.promise_two}
              required
            ></s-text-field>
            <s-text-field
              name="promise_three"
              label="Promise three"
              value={values.promise_three}
              required
            ></s-text-field>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <s-button
                type="submit"
                tone="success"
                {...(isSaving ? { loading: true } : {})}
              >
                Save promises
              </s-button>
              {saved && <s-text appearance="bodyMd">Saved</s-text>}
            </div>
            {userErrors.length > 0 && (
              <s-banner status="critical">
                {userErrors.map((error, index) => (
                  <div key={index}>{error.message}</div>
                ))}
              </s-banner>
            )}
          </s-stack>
        </Form>
      </s-section>
    </s-page>
  );
}

export const headers = (headersArgs) => boundary.headers(headersArgs);
export function ErrorBoundary() {
  return boundary.error(useRouteError());
}
