import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';

const typeDefs = `#graphql
  type Book {
    id: ID!
    title: String!
    author: String!
  }

  type Query {
    books: [Book]
    book(id: ID!): Book
  }

  type Mutation {
    addBook(title: String!, author: String!): Book
    updateBook(id: ID!, title: String, author: String): Book
    deleteBook(id: ID!): Boolean
  }
`;

let books = [
    { id: '1', title: 'The Pragmatic Programmer', author: 'Andrew Hunt' },
    { id: '2', title: 'Clean Code', author: 'Robert C. Martin' },
];

const resolvers = {
    Query: {
        books: () => books,
        book: (_, { id }) => books.find((b) => b.id === id),
    },
    Mutation: {
        addBook: (_, { title, author }) => {
            const lastId = Math.max(...books.map(b => b.id));
            const newBook = { id: String(lastId + 1), title, author };
            books.push(newBook);
            return newBook;
        },
        updateBook: (_, { id, title, author }) => {
            const book = books.find((b) => b.id === id);
            if (!book) return null;

            if (title !== undefined) book.title = title;
            if (author !== undefined) book.author = author;

            return book;
        },
        deleteBook: (_, { id }) => {
            const initialLength = books.length;
            books = books.filter((b) => b.id !== id);

            return books.length < initialLength;
        }
    }
};

const server = new ApolloServer({ typeDefs, resolvers });
const { url } = await startStandaloneServer(server, { listen: { port: 4000 } });

console.log(`Server ready at: ${url}`);