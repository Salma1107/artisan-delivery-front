// SERVICE API ULTRA SIMPLE
const API_URL = 'http://localhost:8080/api';

// Fonctions pour les Clients
export const clientApi = {
    // Récupérer tous les clients
    getAll: async () => {
        try {
            const response = await fetch(`${API_URL}/clients`);
            return await response.json();
        } catch (error) {
            console.log("Backend non disponible - utilisation des données fictives");
            // Données fictives si backend est down
            return [
                { id: 1, nom: "Ahmed Hassan", email: "ahmed@example.com", telephone: "0612345678" },
                { id: 2, nom: "Fatima Zohra", email: "fatima@example.com", telephone: "0623456789" }
            ];
        }
    },

    // Créer un nouveau client
    create: async (clientData) => {
        try {
            const response = await fetch(`${API_URL}/clients`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(clientData)
            });
            return await response.json();
        } catch (error) {
            console.log("Backend non disponible - simulation");
            // Simule un ID pour les tests
            return { ...clientData, id: Date.now() };
        }
    },

    // Supprimer un client
    delete: async (id) => {
        try {
            await fetch(`${API_URL}/clients/${id}`, {
                method: 'DELETE'
            });
            return true;
        } catch (error) {
            console.log("Backend non disponible - simulation suppression");
            return true; // Simule une suppression réussie
        }
    }
};

// Fonctions pour les Produits
export const produitApi = {
    getAll: async () => {
        try {
            const response = await fetch(`${API_URL}/produits`);
            return await response.json();
        } catch (error) {
            return [
                { id: 1, nom: "Table en Bois", prix: 2500, description: "Table artisanale" },
                { id: 2, nom: "Tapis Berbère", prix: 1800, description: "Tapis traditionnel" }
            ];
        }
    },

    create: async (produitData) => {
        try {
            const response = await fetch(`${API_URL}/produits`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(produitData)
            });
            return await response.json();
        } catch (error) {
            return { ...produitData, id: Date.now() };
        }
    }
};

// Fonctions pour les Commandes
export const commandeApi = {
    getAll: async () => {
        try {
            const response = await fetch(`${API_URL}/commandes`);
            return await response.json();
        } catch (error) {
            return [];
        }
    },

    create: async (commandeData) => {
        try {
            const response = await fetch(`${API_URL}/commandes`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(commandeData)
            });
            return await response.json();
        } catch (error) {
            return { ...commandeData, id: Date.now() };
        }
    }
};

// Fonctions pour les Livraisons
export const livraisonApi = {
    getAll: async () => {
        try {
            const response = await fetch(`${API_URL}/livraisons`);
            return await response.json();
        } catch (error) {
            return [];
        }
    },

    create: async (livraisonData) => {
        try {
            const response = await fetch(`${API_URL}/livraisons`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(livraisonData)
            });
            return await response.json();
        } catch (error) {
            return { ...livraisonData, id: Date.now() };
        }
    }
};

// Vérifier si le backend est connecté
export const checkBackend = async () => {
    try {
        const response = await fetch(`${API_URL}/test`);
        const data = await response.text();
        return { ok: true, message: data };
    } catch (error) {
        return { ok: false, message: 'Backend non connecté' };
    }
};