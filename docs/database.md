# Database

Deskly uses Supabase Postgres with pgvector. There are 31 tables in five groups. Every table has an `id uuid` and `created_at`. Money is stored as whole piasters (`100000` = EGP 1,000).

Built so far: `profiles` (#19). The rest is the plan from the architecture doc and is added task by task, each change in a migration under `supabase/migrations`.

## People, catalog and sales

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : "has"
  PROFILES |o--o| CUSTOMERS : "signed-up customer"
  CUSTOMERS ||--o{ ADDRESSES : "has"
  CATEGORIES ||--o{ PRODUCTS : "contains"
  PRODUCTS ||--o{ PRODUCT_IMAGES : "has"
  PRODUCTS ||--o{ VARIANTS : "comes in"
  CUSTOMERS ||--o{ WISHLIST_ITEMS : "saves"
  PRODUCTS ||--o{ WISHLIST_ITEMS : "saved as"
  CUSTOMERS ||--o{ CARTS : "owns"
  CARTS ||--o{ CART_ITEMS : "holds"
  VARIANTS ||--o{ CART_ITEMS : "added as"
  CUSTOMERS ||--o{ ORDERS : "places"
  ORDERS ||--o{ ORDER_ITEMS : "contains"
  VARIANTS ||--o{ ORDER_ITEMS : "sold as"
  ORDERS ||--o{ ORDER_EVENTS : "tracked by"
  ORDERS ||--o{ PAYMENTS : "paid by"
  ORDERS ||--o{ RETURNS : "may have"
  RETURNS ||--o{ RETURN_ITEMS : "lists"
  ORDER_ITEMS ||--o{ RETURN_ITEMS : "returned as"
  AUTH_USERS {
    uuid id PK
    text email
    text encrypted_password
  }
  PROFILES {
    uuid id PK "same as auth user"
    user_role role "customer, agent, admin"
    text full_name
    text phone
    boolean is_active
  }
  CUSTOMERS {
    uuid id PK
    uuid profile_id FK "null for guests"
    text email
    text phone
    text city
    text ai_summary
  }
  ADDRESSES {
    uuid id PK
    uuid customer_id FK
    text governorate
    text line
    boolean is_default
  }
  CATEGORIES {
    uuid id PK
    text name
    text slug
    boolean on_home
  }
  PRODUCTS {
    uuid id PK
    uuid category_id FK
    text name
    int price "piasters"
    boolean is_visible
    vector embedding
  }
  PRODUCT_IMAGES {
    uuid id PK
    uuid product_id FK
    text url
  }
  VARIANTS {
    uuid id PK
    uuid product_id FK
    text color
    text size
    int stock
  }
  WISHLIST_ITEMS {
    uuid customer_id FK
    uuid product_id FK
  }
  CARTS {
    uuid id PK
    uuid customer_id FK "or session_id"
  }
  CART_ITEMS {
    uuid cart_id FK
    uuid variant_id FK
    int qty
  }
  ORDERS {
    uuid id PK
    text number
    uuid customer_id FK
    text status
    int total
    jsonb address "copied at order time"
  }
  ORDER_ITEMS {
    uuid id PK
    uuid order_id FK
    uuid variant_id FK
    int price "copied"
    int qty
  }
  ORDER_EVENTS {
    uuid order_id FK
    text status
    text note
  }
  PAYMENTS {
    uuid order_id FK
    text provider "paymob"
    text status
    int amount
  }
  RETURNS {
    uuid id PK
    uuid order_id FK
    text reason
    text status
  }
  RETURN_ITEMS {
    uuid return_id FK
    uuid order_item_id FK
    int qty
  }
  DISCOUNTS {
    uuid id PK
    text code
    text type
    int value
  }
  SHIPPING_RULES {
    uuid id PK
    text governorate
    int fee
  }
```

## Support and AI

`CUSTOMERS` and `PROFILES` are the same tables as above.

```mermaid
erDiagram
  CUSTOMERS ||--o{ CONVERSATIONS : "starts"
  CONVERSATIONS ||--o{ MESSAGES : "has"
  CONVERSATIONS ||--o| TICKETS : "hands off to"
  CUSTOMERS ||--o{ TICKETS : "is about"
  PROFILES ||--o{ TICKETS : "assigned to agent"
  TICKETS ||--o{ TICKET_NOTES : "has"
  PROFILES ||--o{ TICKET_NOTES : "writes"
  CONVERSATIONS ||--o{ AI_TRACES : "logged in"
  MESSAGES ||--o{ AI_FEEDBACK : "rated by"
  KB_DOCUMENTS ||--o{ KB_CHUNKS : "split into"
  EVAL_CASES ||--o{ EVAL_RUNS : "scored in"
  CONVERSATIONS {
    uuid id PK
    uuid customer_id FK
    text channel "web, later whatsapp"
    text mode "ai, waiting, human, resolved"
  }
  MESSAGES {
    uuid id PK
    uuid conversation_id FK
    text role "customer, ai, agent, tool"
    text content
    uuid author_id FK
  }
  TICKETS {
    uuid id PK
    uuid conversation_id FK
    uuid customer_id FK
    uuid assignee_id FK "agent profile"
    text status
    text priority
    text summary
    vector embedding
  }
  TICKET_NOTES {
    uuid id PK
    uuid ticket_id FK
    uuid author_id FK
    text body "internal only"
  }
  KB_DOCUMENTS {
    uuid id PK
    text title
    text body_md
    text status
  }
  KB_CHUNKS {
    uuid id PK
    uuid document_id FK
    text content
    vector embedding
  }
  AI_TRACES {
    uuid id PK
    uuid conversation_id FK
    text model
    jsonb tool_calls
    int tokens_in
    int tokens_out
  }
  AI_FEEDBACK {
    uuid id PK
    uuid message_id FK
    int rating
  }
  EVAL_CASES {
    uuid id PK
    text input
    text expected_source
  }
  EVAL_RUNS {
    uuid id PK
    uuid case_id FK
    int score
  }
  AGENT_SETTINGS {
    uuid id PK
    text tone
    jsonb handoff_rules
  }
  MACROS {
    uuid id PK
    text title
    text body
  }
```
