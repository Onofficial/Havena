# Havena

Havena is a server-rendered accommodation listing application built with Node.js, Express, MongoDB, Mongoose, EJS, and EJS-Mate. Users can browse stays, create and manage listings, and add or remove reviews.

## Features

- Browse all available listings.
- View a listing and its reviews.
- Create, edit, and delete listings.
- Add and delete reviews with ratings from 1 to 5.
- Validate listing and review input with Joi.
- Automatically remove reviews when their listing is deleted.
- Show success and error flash messages after actions.
- Redirect gracefully when a requested listing no longer exists.
- Render custom 404 and error pages.
- Use shared EJS layouts, navigation, footer, CSS, and JavaScript.

## Technology stack

- Node.js and Express 5
- MongoDB and Mongoose
- EJS and EJS-Mate
- Joi validation
- `express-session` and `connect-flash`
- `method-override`
- Bootstrap, Font Awesome, Google Fonts, and custom CSS

## Requirements

- Node.js 18 or newer
- npm
- A running MongoDB database or MongoDB Atlas cluster

Check your installation:

```bash
node --version
npm --version
```

## Installation

```bash
git clone <your-repository-url>
cd Havena
npm install
```

## Environment configuration

Create a `.env` file in the project root. Do not commit it to version control.

```env
MONGO_URI=mongodb://127.0.0.1:27017/havena
SESSION_SECRET=replace-this-with-a-long-random-secret
```

| Variable | Required | Description |
| --- | --- | --- |
| `MONGO_URI` | Yes | MongoDB connection string used by the app and seed script. |
| `SESSION_SECRET` | Recommended | Secret used to sign session cookies. A development fallback exists, but production should define this variable. |

For MongoDB Atlas, use the connection string supplied by Atlas:

```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/havena?retryWrites=true&w=majority
```

## Running the application

Start the server from the project root:

```bash
node app.js
```

Open:

```text
http://localhost:8080
```

The current `package.json` does not define a start script. During development, Nodemon can be run with:

```bash
npx nodemon app.js
```

Optional `package.json` scripts:

```json
{
  "scripts": {
    "start": "node app.js",
    "dev": "nodemon app.js"
  }
}
```

## Loading sample data

Sample listings are stored in `init/data.js`. To reset the listings collection and insert the sample data:

```bash
node init/index.js
```

The script loads `.env`, connects to MongoDB, deletes all existing listings, inserts the sample records, and disconnects.

**Warning:** The initializer is destructive. It deletes the current listings before inserting sample data. Use it only for development or when you intentionally want to reset the database.

## Routes

### General routes

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/` | Displays the root response. |
| Any | Unknown path | Renders the custom 404 page. |

### Listing routes

The listing router is mounted at `/listings`.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/listings` | Display all listings. |
| `GET` | `/listings/new` | Display the new-listing form. |
| `POST` | `/listings` | Validate and create a listing. |
| `GET` | `/listings/:id` | Display one listing and its reviews. |
| `GET` | `/listings/:id/edit` | Display the edit form. |
| `PUT` | `/listings/:id` | Validate and update a listing. |
| `DELETE` | `/listings/:id` | Delete a listing and its reviews. |

### Review routes

The review router is mounted at `/listings/:id/reviews`.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/listings/:id/reviews` | Validate and add a review. |
| `DELETE` | `/listings/:id/reviews/:reviewId` | Remove a review from the listing and database. |

HTML forms use `method-override` for `PUT` and `DELETE` requests. For example:

```text
/listings/abc123?_method=DELETE
```

## Flash messages

Sessions are initialized before `connect-flash`:

```js
app.use(session(sessionOptions));
app.use(flash());
```

The app exposes both message types to all EJS templates:

```js
app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    next();
});
```

Success messages are used when:

- A listing is created, updated, or deleted.
- A review is added or deleted.

Error messages are used when a user tries to view, edit, update, or delete a listing that no longer exists. The user is redirected to `/listings`, where the shared layout displays the message.

Flash alerts are rendered in `views/layouts/boilerplate.ejs`, so they work across all pages using that layout.

## Validation rules

Listing and review validation is defined in `schema.js`.

### Listings

- `title`, `description`, `location`, and `country` are required.
- Those text fields accept letters, spaces, and basic punctuation.
- `price` is required and must be zero or greater.
- `image` is optional and may be empty.
- Empty image values receive a default Unsplash image from the Mongoose model.

### Reviews

- `rating` is required and must be between 1 and 5.
- `comment` is required and cannot be empty after trimming.

Invalid data produces a controlled `400` error response.

## Data models

### Listing

A listing contains `title`, `description`, `image`, `price`, `location`, `country`, and an array of references to review documents.

The listing model has a `findOneAndDelete` post-hook that removes associated reviews when a listing is deleted.

### Review

A review contains `comment`, `rating`, and `createdAt`. Reviews are stored as separate documents and referenced by listings.

## Project structure

```text
Havena/
├── app.js                    # Express application entry point
├── package.json              # Dependencies and project metadata
├── schema.js                 # Joi validation schemas
├── Models/
│   ├── listing.js            # Listing model and review cleanup hook
│   └── review.js             # Review model
├── routes/
│   ├── listings.js           # Listing CRUD routes
│   └── Review.js             # Review routes
├── init/
│   ├── data.js               # Sample listing data
│   └── index.js              # Database reset and seed script
├── utils/
│   ├── ExpressError.js       # Custom error class
│   └── wrapAsync.js          # Async route error wrapper
├── views/
│   ├── layouts/              # Shared EJS layouts
│   ├── includes/             # Navbar and footer partials
│   └── listings/             # Listing and error pages
└── public/
    ├── css/                  # Application styles
    ├── js/                   # Browser-side JavaScript
    └── havena.png            # Static image asset
```

## Error handling

`ExpressError` provides a status code and message for controlled failures. `wrapAsync` forwards rejected async route promises to Express. The final error middleware maps common statuses to friendly messages and renders `views/listings/error.ejs`.

Unknown routes are converted into a `404` error by the catch-all route.

## Development notes

- The server port is currently hardcoded to `8080` in `app.js`.
- Sessions use the default in-memory store, which is suitable for development but not production.
- Authentication and authorization are not currently implemented; listing and review actions are publicly accessible.
- `npm test` is still a placeholder and does not run automated tests.
- Listing images use external URLs when supplied.
- The production session secret should always be set through `SESSION_SECRET`.

## Troubleshooting

### MongoDB connection fails

Check that MongoDB is running, `MONGO_URI` exists in the root `.env`, the credentials are correct, and your IP address is allowed by MongoDB Atlas if using Atlas.

### Flash messages do not appear

Confirm that:

1. `app.use(session(sessionOptions))` runs before `app.use(flash())`.
2. The flash middleware calls `next()`.
3. Messages are assigned to `res.locals`, not `req.locals`.
4. The destination page uses `views/layouts/boilerplate.ejs`.

### A deleted listing causes an error

Listing routes check for missing documents and redirect to `/listings` with an error flash message. Restart the server after route changes if Nodemon is not running.

## License

This project currently uses the `ISC` license declared in `package.json`.
