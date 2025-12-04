import { Client, Databases, Query, ID, Account } from "appwrite";

const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const COLLECTION_ID = import.meta.env.VITE_APPWRITE_COLLECTION_ID; 
const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID; 
const ENDPOINT = import.meta.env.VITE_APPWRITE_ENDPOINT;

const client = new Client()
.setEndpoint(ENDPOINT)
.setProject(PROJECT_ID);

const account = new Account(client);
const databases = new Databases(client);

// Export the main client instances
export { client, account, databases };

export const updateSearchCount = async ({searchTerm , movie}) => {
    // 1. Use Appwrite SDK to check if the search term exists in the database
    try {
        const result = await databases.listDocuments(DATABASE_ID , COLLECTION_ID, [Query.equal('searchTerm', searchTerm)]);

                // 2. If it does, update the count.
            if(result.documents.length > 0 ){
                const doc = result.documents[0];
                await databases.updateDocument(DATABASE_ID, COLLECTION_ID, doc.$id, {
                    count: doc.count + 1 ,
                });
                 // 3. If it doesn't, create a new document wth the search term and count as 1.
            } else {
                await databases.createDocument(DATABASE_ID, COLLECTION_ID, ID.unique(), {
                    searchTerm, 
                    count : 1, 
                    movie_id : movie.id,
                    poster_url : `https://image.tmdb.org/t/p/w500${movie.poster_path}`, 
                } )
                
            }
    }catch (err) {
        console.error('Error updating search count:', err);
    }
}

// Get popular search terms from Appwrite
export const getPopularSearches = async (limit = 10) => {
    try {
        const result = await databases.listDocuments(
            DATABASE_ID, 
            COLLECTION_ID, 
            [
                Query.orderDesc('count'),
                Query.limit(limit)
            ]
        );
        return result.documents;
    } catch (err) {
        console.error(' Error fetching popular searches:', err);
        return [];
    }
}

// Get search analytics for a specific term
export const getSearchAnalytics = async (searchTerm) => {
    try {
        const result = await databases.listDocuments(
            DATABASE_ID, 
            COLLECTION_ID, 
            [Query.equal('searchTerm', searchTerm)]
        );
        return result.documents[0] || null;
    } catch (err) {
        console.error('Error fetching search analytics:', err);
        return null;
    }
}