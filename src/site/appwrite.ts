// Appwrite client for the site: accounts (email + password) and the user's
// gallery. Project and endpoint ids are public by design; access is enforced
// by row permissions in TablesDB and by the function checking the user's JWT.
import { Account, Client, TablesDB } from 'appwrite';

const env = import.meta.env;

export const APPWRITE_ENDPOINT: string = env.VITE_APPWRITE_ENDPOINT ?? 'https://sgp.cloud.appwrite.io/v1';
export const APPWRITE_PROJECT: string = env.VITE_APPWRITE_PROJECT_ID ?? '6b091697003884aa1d06';
export const GALLERY_DB: string = env.VITE_GALLERY_DB_ID ?? 'openassets';
/** The asset-mcp function: hybrid search, gallery search, MCP token minting, and the MCP server itself. */
export const FUNCTION_URL: string = (env.VITE_FUNCTION_URL ?? 'https://openassets-mcp.sgp.appwrite.run').replace(/\/+$/, '');

export const client = new Client().setEndpoint(APPWRITE_ENDPOINT).setProject(APPWRITE_PROJECT);
export const account = new Account(client);
export const tables = new TablesDB(client);
