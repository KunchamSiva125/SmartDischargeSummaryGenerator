import { Client, Account, Databases } from 'appwrite';

const client = new Client();

client
    .setEndpoint('https://fra.cloud.appwrite.io/v1')
    .setProject('698dc413002ca5caba4d');

export const account = new Account(client);
export const databases = new Databases(client);
export { client };
