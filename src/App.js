import React, { useState, useEffect } from 'react';
import './App.css';
import { clientApi, produitApi, commandeApi, livraisonApi, checkBackend } from './services/api';

function App() {
    const [activeTab, setActiveTab] = useState('dashboard');

    // Données chargées depuis l'API
    const [clients, setClients] = useState([]);
    const [produits, setProduits] = useState([]);
    const [commandes, setCommandes] = useState([]);
    const [livraisons, setLivraisons] = useState([]);
    const [backendStatus, setBackendStatus] = useState({ ok: false, message: '' });

    // Form states
    const [newClient, setNewClient] = useState({ nom: '', email: '', telephone: '', adresse: '' });
    const [newProduit, setNewProduit] = useState({ nom: '', prix: '', description: '', categorie: '' });
    const [newCommande, setNewCommande] = useState({
        dateCommande: new Date().toISOString().split('T')[0],
        clientId: '',
        produitId: '',
        quantite: 1
    });
    const [newLivraison, setNewLivraison] = useState({
        dateLivraison: '',
        adresse: '',
        commandeId: '',
        livreurId: ''
    });

    // Charger les données au démarrage
    useEffect(() => {
        loadAllData();
        checkBackendStatus();
    }, []);

    const checkBackendStatus = async () => {
        const status = await checkBackend();
        setBackendStatus(status);
    };

    const loadAllData = async () => {
        try {
            const [clientsData, produitsData, commandesData, livraisonsData] = await Promise.all([
                clientApi.getAll(),
                produitApi.getAll(),
                commandeApi.getAll(),
                livraisonApi.getAll()
            ]);

            setClients(clientsData);
            setProduits(produitsData);
            setCommandes(commandesData);
            setLivraisons(livraisonsData);
        } catch (error) {
            console.log("Erreur chargement données:", error);
        }
    };

    // Statistiques
    const stats = {
        totalClients: clients.length,
        totalProduits: produits.length,
        totalCommandes: commandes.length,
        totalLivraisons: livraisons.length,
        revenuTotal: commandes.reduce((sum, cmd) => sum + (cmd.montantTotal || 0), 0)
    };

    // AJOUTER CLIENT
    const handleAddClient = async (e) => {
        e.preventDefault();
        try {
            const createdClient = await clientApi.create(newClient);
            setClients([...clients, createdClient]);
            setNewClient({ nom: '', email: '', telephone: '', adresse: '' });
            document.getElementById('addClientModal').style.display = 'none';
            alert('✅ Client ajouté avec succès dans la base de données!');
        } catch (error) {
            alert('❌ Erreur lors de l\'ajout du client');
        }
    };

    // AJOUTER PRODUIT
    const handleAddProduit = async (e) => {
        e.preventDefault();
        try {
            const produitData = {
                ...newProduit,
                prix: parseFloat(newProduit.prix)
            };
            const createdProduit = await produitApi.create(produitData);
            setProduits([...produits, createdProduit]);
            setNewProduit({ nom: '', prix: '', description: '', categorie: '' });
            document.getElementById('addProduitModal').style.display = 'none';
            alert('✅ Produit ajouté avec succès dans la base de données!');
        } catch (error) {
            alert('❌ Erreur lors de l\'ajout du produit');
        }
    };

    // AJOUTER COMMANDE
    const handleAddCommande = async (e) => {
        e.preventDefault();
        try {
            const produit = produits.find(p => p.id === parseInt(newCommande.produitId));
            const client = clients.find(c => c.id === parseInt(newCommande.clientId));
            const montantTotal = produit ? produit.prix * newCommande.quantite : 0;

            const commandeData = {
                dateCommande: newCommande.dateCommande,
                clientId: parseInt(newCommande.clientId),
                produitId: parseInt(newCommande.produitId),
                quantite: parseInt(newCommande.quantite),
                montantTotal: montantTotal,
                statut: 'EN_ATTENTE'
            };

            const createdCommande = await commandeApi.create(commandeData);
            setCommandes([...commandes, createdCommande]);
            setNewCommande({
                dateCommande: new Date().toISOString().split('T')[0],
                clientId: '',
                produitId: '',
                quantite: 1
            });
            document.getElementById('addCommandeModal').style.display = 'none';
            alert('✅ Commande créée avec succès dans la base de données!');
        } catch (error) {
            alert('❌ Erreur lors de la création de la commande');
        }
    };

    // AJOUTER LIVRAISON
    const handleAddLivraison = async (e) => {
        e.preventDefault();
        try {
            const livraisonData = {
                ...newLivraison,
                commandeId: parseInt(newLivraison.commandeId),
                livreurId: parseInt(newLivraison.livreurId) || null,
                statut: 'PLANIFIEE'
            };

            const createdLivraison = await livraisonApi.create(livraisonData);
            setLivraisons([...livraisons, createdLivraison]);
            setNewLivraison({
                dateLivraison: '',
                adresse: '',
                commandeId: '',
                livreurId: ''
            });
            document.getElementById('addLivraisonModal').style.display = 'none';
            alert('✅ Livraison planifiée avec succès dans la base de données!');
        } catch (error) {
            alert('❌ Erreur lors de la planification de la livraison');
        }
    };

    // SUPPRIMER CLIENT
    const handleDeleteClient = async (id) => {
        if (window.confirm('Voulez-vous vraiment supprimer ce client?')) {
            try {
                await clientApi.delete(id);
                setClients(clients.filter(client => client.id !== id));
                alert('✅ Client supprimé de la base de données!');
            } catch (error) {
                alert('❌ Erreur lors de la suppression');
            }
        }
    };

    // Fonction pour obtenir le nom du client
    const getClientName = (clientId) => {
        const client = clients.find(c => c.id === clientId);
        return client ? client.nom : `Client ${clientId}`;
    };

    return (
        <div className="app-container">
            {/* Sidebar */}
            <aside className="sidebar">
                <div className="sidebar-header">
                    <h2>🛍️ Artisanat Maroc</h2>
                    <p className="subtitle">Système de Gestion</p>
                </div>

                <nav className="sidebar-nav">
                    <button
                        className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
                        onClick={() => setActiveTab('dashboard')}
                    >
                        <span className="nav-icon">📊</span>
                        <span className="nav-text">Tableau de Bord</span>
                    </button>

                    <button
                        className={`nav-item ${activeTab === 'clients' ? 'active' : ''}`}
                        onClick={() => setActiveTab('clients')}
                    >
                        <span className="nav-icon">👥</span>
                        <span className="nav-text">Clients</span>
                    </button>

                    <button
                        className={`nav-item ${activeTab === 'produits' ? 'active' : ''}`}
                        onClick={() => setActiveTab('produits')}
                    >
                        <span className="nav-icon">🛍️</span>
                        <span className="nav-text">Produits</span>
                    </button>

                    <button
                        className={`nav-item ${activeTab === 'commandes' ? 'active' : ''}`}
                        onClick={() => setActiveTab('commandes')}
                    >
                        <span className="nav-icon">📦</span>
                        <span className="nav-text">Commandes</span>
                    </button>

                    <button
                        className={`nav-item ${activeTab === 'livraisons' ? 'active' : ''}`}
                        onClick={() => setActiveTab('livraisons')}
                    >
                        <span className="nav-icon">🚚</span>
                        <span className="nav-text">Livraisons</span>
                    </button>
                </nav>

                <div className="sidebar-footer">
                    <div className="user-info">
                        <div className="user-avatar">IM</div>
                        <div className="user-details">
                            <strong>Imane</strong>
                            <span>Administrateur</span>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="main-content">
                {/* Header */}
                <header className="main-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <h1>
                            {activeTab === 'dashboard' && '📊 Tableau de Bord'}
                            {activeTab === 'clients' && '👥 Gestion des Clients'}
                            {activeTab === 'produits' && '🛍️ Catalogue des Produits'}
                            {activeTab === 'commandes' && '📦 Gestion des Commandes'}
                            {activeTab === 'livraisons' && '🚚 Gestion des Livraisons'}
                        </h1>
                        <div className={`backend-indicator ${backendStatus.ok ? 'connected' : 'disconnected'}`}>
                            {backendStatus.ok ? '✅ BD Connectée' : '❌ BD Non Connectée'}
                        </div>
                    </div>
                    <div className="header-actions">
                        <button className="btn-notification">
                            <span className="notification-icon">🔔</span>
                            <span className="notification-badge">3</span>
                        </button>
                        <div className="date-display">
                            {new Date().toLocaleDateString('fr-FR', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            })}
                        </div>
                    </div>
                </header>

                {/* Dashboard */}
                {activeTab === 'dashboard' && (
                    <div className="dashboard-content">
                        {/* Stats Cards */}
                        <div className="stats-grid">
                            <div className="stat-card">
                                <div className="stat-icon">👥</div>
                                <div className="stat-info">
                                    <h3>Clients</h3>
                                    <p className="stat-number">{stats.totalClients}</p>
                                </div>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon">🛍️</div>
                                <div className="stat-info">
                                    <h3>Produits</h3>
                                    <p className="stat-number">{stats.totalProduits}</p>
                                </div>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon">📦</div>
                                <div className="stat-info">
                                    <h3>Commandes</h3>
                                    <p className="stat-number">{stats.totalCommandes}</p>
                                </div>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon">🚚</div>
                                <div className="stat-info">
                                    <h3>Livraisons</h3>
                                    <p className="stat-number">{stats.totalLivraisons}</p>
                                </div>
                            </div>

                            <div className="stat-card revenue">
                                <div className="stat-icon">💰</div>
                                <div className="stat-info">
                                    <h3>Revenu Total</h3>
                                    <p className="stat-number">{stats.revenuTotal.toLocaleString()} DH</p>
                                </div>
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="quick-actions-section">
                            <h2 className="section-title">⚡ Actions Rapides</h2>
                            <div className="action-buttons">
                                <button className="action-btn" onClick={() => setActiveTab('clients')}>
                                    <span className="action-icon">➕</span>
                                    <span>Ajouter Client</span>
                                </button>
                                <button className="action-btn" onClick={() => setActiveTab('produits')}>
                                    <span className="action-icon">➕</span>
                                    <span>Ajouter Produit</span>
                                </button>
                                <button className="action-btn" onClick={() => setActiveTab('commandes')}>
                                    <span className="action-icon">➕</span>
                                    <span>Nouvelle Commande</span>
                                </button>
                                <button className="action-btn" onClick={() => setActiveTab('livraisons')}>
                                    <span className="action-icon">➕</span>
                                    <span>Planifier Livraison</span>
                                </button>
                            </div>
                        </div>

                        {/* Recent Orders */}
                        <div className="recent-orders">
                            <h2 className="section-title">📝 Commandes Récentes</h2>
                            <div className="orders-table">
                                <table>
                                    <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Date</th>
                                        <th>Client</th>
                                        <th>Montant</th>
                                        <th>Statut</th>
                                        <th>Actions</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {commandes.slice(0, 5).map(commande => (
                                        <tr key={commande.id}>
                                            <td className="order-id">#{commande.id}</td>
                                            <td>{commande.dateCommande}</td>
                                            <td>{getClientName(commande.clientId)}</td>
                                            <td className="order-amount">{commande.montantTotal || '0'} DH</td>
                                            <td>
                          <span className={`status-badge status-${commande.statut?.toLowerCase()}`}>
                            {commande.statut || 'EN_ATTENTE'}
                          </span>
                                            </td>
                                            <td>
                                                <button className="btn-action view">Voir</button>
                                                <button className="btn-action edit">Modifier</button>
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* Clients Page */}
                {activeTab === 'clients' && (
                    <div className="page-content">
                        <div className="page-header">
                            <h2>👥 Gestion des Clients</h2>
                            <button className="btn-primary" onClick={() => document.getElementById('addClientModal').style.display = 'block'}>
                                <span>➕</span> Nouveau Client
                            </button>
                        </div>

                        {/* Clients Table */}
                        <div className="data-table-container">
                            <div className="table-header">
                                <h3>Liste des Clients ({clients.length})</h3>
                                <div className="table-actions">
                                    <input type="text" placeholder="🔍 Rechercher un client..." className="search-input" />
                                    <button className="btn-export">📥 Exporter</button>
                                </div>
                            </div>

                            <table className="data-table">
                                <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Nom</th>
                                    <th>Email</th>
                                    <th>Téléphone</th>
                                    <th>Adresse</th>
                                    <th>Actions</th>
                                </tr>
                                </thead>
                                <tbody>
                                {clients.map(client => (
                                    <tr key={client.id}>
                                        <td className="client-id">#{client.id}</td>
                                        <td>
                                            <div className="client-info">
                                                <div className="client-avatar">{client.nom?.charAt(0) || 'C'}</div>
                                                <div>
                                                    <strong>{client.nom}</strong>
                                                </div>
                                            </div>
                                        </td>
                                        <td>{client.email}</td>
                                        <td>{client.telephone || '-'}</td>
                                        <td className="address-cell">{client.adresse || '-'}</td>
                                        <td>
                                            <div className="action-buttons-cell">
                                                <button className="btn-icon edit" title="Modifier">✏️</button>
                                                <button
                                                    className="btn-icon delete"
                                                    title="Supprimer"
                                                    onClick={() => handleDeleteClient(client.id)}
                                                >
                                                    🗑️
                                                </button>
                                                <button className="btn-icon view" title="Voir détails">👁️</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Add Client Modal */}
                        <div id="addClientModal" className="modal" style={{display: 'none'}}>
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h3>➕ Ajouter un Nouveau Client</h3>
                                    <button className="modal-close" onClick={() => document.getElementById('addClientModal').style.display = 'none'}>
                                        ×
                                    </button>
                                </div>
                                <form onSubmit={handleAddClient}>
                                    <div className="form-group">
                                        <label>Nom Complet *</label>
                                        <input
                                            type="text"
                                            placeholder="Nom et prénom"
                                            value={newClient.nom}
                                            onChange={(e) => setNewClient({...newClient, nom: e.target.value})}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Email *</label>
                                        <input
                                            type="email"
                                            placeholder="email@example.com"
                                            value={newClient.email}
                                            onChange={(e) => setNewClient({...newClient, email: e.target.value})}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Téléphone</label>
                                        <input
                                            type="tel"
                                            placeholder="06 XX XX XX XX"
                                            value={newClient.telephone}
                                            onChange={(e) => setNewClient({...newClient, telephone: e.target.value})}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Adresse</label>
                                        <textarea
                                            placeholder="Adresse complète"
                                            value={newClient.adresse}
                                            onChange={(e) => setNewClient({...newClient, adresse: e.target.value})}
                                            rows="3"
                                        />
                                    </div>

                                    <div className="modal-footer">
                                        <button type="button" className="btn-secondary" onClick={() => document.getElementById('addClientModal').style.display = 'none'}>
                                            Annuler
                                        </button>
                                        <button type="submit" className="btn-primary">
                                            Enregistrer
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}

                {/* Produits Page */}
                {activeTab === 'produits' && (
                    <div className="page-content">
                        <div className="page-header">
                            <h2>🛍️ Catalogue des Produits</h2>
                            <button className="btn-primary" onClick={() => document.getElementById('addProduitModal').style.display = 'block'}>
                                <span>➕</span> Nouveau Produit
                            </button>
                        </div>

                        {/* Products Grid */}
                        <div className="products-grid">
                            {produits.map(produit => (
                                <div key={produit.id} className="product-card">
                                    <div className="product-image">
                                        <div className="image-placeholder">
                                            {produit.categorie === 'Meuble' && '🪑'}
                                            {produit.categorie === 'Décoration' && '🏺'}
                                            {produit.categorie === 'Artisanat' && '🎨'}
                                            {(!produit.categorie || produit.categorie === '') && '📦'}
                                        </div>
                                    </div>
                                    <div className="product-info">
                                        <div className="product-header">
                                            <h3>{produit.nom}</h3>
                                            <span className="product-price">{produit.prix} DH</span>
                                        </div>
                                        <p className="product-description">{produit.description || 'Aucune description'}</p>
                                        <div className="product-footer">
                                            <span className="product-category">{produit.categorie || 'Non catégorisé'}</span>
                                            <div className="product-actions">
                                                <button className="btn-small edit">Modifier</button>
                                                <button className="btn-small delete">Supprimer</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Add Product Modal */}
                        <div id="addProduitModal" className="modal" style={{display: 'none'}}>
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h3>➕ Ajouter un Nouveau Produit</h3>
                                    <button className="modal-close" onClick={() => document.getElementById('addProduitModal').style.display = 'none'}>
                                        ×
                                    </button>
                                </div>
                                <form onSubmit={handleAddProduit}>
                                    <div className="form-group">
                                        <label>Nom du Produit *</label>
                                        <input
                                            type="text"
                                            placeholder="ex: Table en bois d'olivier"
                                            value={newProduit.nom}
                                            onChange={(e) => setNewProduit({...newProduit, nom: e.target.value})}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Prix (DH) *</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            placeholder="2500.00"
                                            value={newProduit.prix}
                                            onChange={(e) => setNewProduit({...newProduit, prix: e.target.value})}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Catégorie</label>
                                        <select
                                            value={newProduit.categorie}
                                            onChange={(e) => setNewProduit({...newProduit, categorie: e.target.value})}
                                        >
                                            <option value="">Sélectionner une catégorie</option>
                                            <option value="Meuble">Meuble</option>
                                            <option value="Décoration">Décoration</option>
                                            <option value="Artisanat">Artisanat</option>
                                            <option value="Textile">Textile</option>
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label>Description</label>
                                        <textarea
                                            placeholder="Description du produit..."
                                            value={newProduit.description}
                                            onChange={(e) => setNewProduit({...newProduit, description: e.target.value})}
                                            rows="4"
                                        />
                                    </div>

                                    <div className="modal-footer">
                                        <button type="button" className="btn-secondary" onClick={() => document.getElementById('addProduitModal').style.display = 'none'}>
                                            Annuler
                                        </button>
                                        <button type="submit" className="btn-primary">
                                            Ajouter au Catalogue
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}

                {/* Commandes Page */}
                {activeTab === 'commandes' && (
                    <div className="page-content">
                        <div className="page-header">
                            <h2>📦 Gestion des Commandes</h2>
                            <button className="btn-primary" onClick={() => document.getElementById('addCommandeModal').style.display = 'block'}>
                                <span>➕</span> Nouvelle Commande
                            </button>
                        </div>

                        {/* Commandes Table */}
                        <div className="data-table-container">
                            <div className="table-header">
                                <h3>Liste des Commandes ({commandes.length})</h3>
                                <div className="table-actions">
                                    <input type="text" placeholder="🔍 Rechercher une commande..." className="search-input" />
                                    <select className="filter-select">
                                        <option value="">Tous les statuts</option>
                                        <option value="EN_ATTENTE">En attente</option>
                                        <option value="EN_COURS">En cours</option>
                                        <option value="LIVREE">Livrée</option>
                                    </select>
                                </div>
                            </div>

                            <table className="data-table">
                                <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Date</th>
                                    <th>Client</th>
                                    <th>Montant</th>
                                    <th>Statut</th>
                                    <th>Actions</th>
                                </tr>
                                </thead>
                                <tbody>
                                {commandes.map(commande => (
                                    <tr key={commande.id}>
                                        <td className="order-id">#{commande.id}</td>
                                        <td>{commande.dateCommande}</td>
                                        <td>{getClientName(commande.clientId)}</td>
                                        <td className="order-amount">{commande.montantTotal || '0'} DH</td>
                                        <td>
                        <span className={`status-badge status-${commande.statut?.toLowerCase()}`}>
                          {commande.statut || 'EN_ATTENTE'}
                        </span>
                                        </td>
                                        <td>
                                            <div className="action-buttons-cell">
                                                <button className="btn-action view">Voir</button>
                                                <button className="btn-action edit">Mettre à jour</button>
                                                <button className="btn-action print">🖨️</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Add Commande Modal */}
                        <div id="addCommandeModal" className="modal" style={{display: 'none'}}>
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h3>➕ Nouvelle Commande</h3>
                                    <button className="modal-close" onClick={() => document.getElementById('addCommandeModal').style.display = 'none'}>
                                        ×
                                    </button>
                                </div>
                                <form onSubmit={handleAddCommande}>
                                    <div className="form-group">
                                        <label>Date de Commande *</label>
                                        <input
                                            type="date"
                                            value={newCommande.dateCommande}
                                            onChange={(e) => setNewCommande({...newCommande, dateCommande: e.target.value})}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Client *</label>
                                        <select
                                            value={newCommande.clientId}
                                            onChange={(e) => setNewCommande({...newCommande, clientId: e.target.value})}
                                            required
                                        >
                                            <option value="">Sélectionner un client</option>
                                            {clients.map(client => (
                                                <option key={client.id} value={client.id}>
                                                    {client.nom} (ID: {client.id})
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label>Produit *</label>
                                        <select
                                            value={newCommande.produitId}
                                            onChange={(e) => setNewCommande({...newCommande, produitId: e.target.value})}
                                            required
                                        >
                                            <option value="">Sélectionner un produit</option>
                                            {produits.map(produit => (
                                                <option key={produit.id} value={produit.id}>
                                                    {produit.nom} - {produit.prix} DH
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label>Quantité *</label>
                                        <input
                                            type="number"
                                            min="1"
                                            value={newCommande.quantite}
                                            onChange={(e) => setNewCommande({...newCommande, quantite: e.target.value})}
                                            required
                                        />
                                    </div>

                                    <div className="modal-footer">
                                        <button type="button" className="btn-secondary" onClick={() => document.getElementById('addCommandeModal').style.display = 'none'}>
                                            Annuler
                                        </button>
                                        <button type="submit" className="btn-primary">
                                            Créer la Commande
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}

                {/* Livraisons Page */}
                {activeTab === 'livraisons' && (
                    <div className="page-content">
                        <div className="page-header">
                            <h2>🚚 Gestion des Livraisons</h2>
                            <button className="btn-primary" onClick={() => document.getElementById('addLivraisonModal').style.display = 'block'}>
                                <span>➕</span> Planifier Livraison
                            </button>
                        </div>

                        {/* Livraisons Cards */}
                        <div className="deliveries-grid">
                            {livraisons.map(livraison => {
                                const commande = commandes.find(c => c.id === livraison.commandeId);
                                return (
                                    <div key={livraison.id} className="delivery-card">
                                        <div className="delivery-header">
                                            <h3>Livraison #{livraison.id}</h3>
                                            <span className={`status-badge status-${livraison.statut?.toLowerCase()}`}>
                        {livraison.statut || 'PLANIFIEE'}
                      </span>
                                        </div>
                                        <div className="delivery-info">
                                            <div className="info-row">
                                                <span className="info-label">📅 Date:</span>
                                                <span className="info-value">{livraison.dateLivraison}</span>
                                            </div>
                                            <div className="info-row">
                                                <span className="info-label">📍 Adresse:</span>
                                                <span className="info-value">{livraison.adresse}</span>
                                            </div>
                                            <div className="info-row">
                                                <span className="info-label">📦 Commande:</span>
                                                <span className="info-value">#{livraison.commandeId}</span>
                                            </div>
                                            {commande && (
                                                <div className="info-row">
                                                    <span className="info-label">💰 Montant:</span>
                                                    <span className="info-value">{commande.montantTotal || '0'} DH</span>
                                                </div>
                                            )}
                                            {livraison.livreurId && (
                                                <div className="info-row">
                                                    <span className="info-label">🚚 Livreur:</span>
                                                    <span className="info-value">ID {livraison.livreurId}</span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="delivery-actions">
                                            <button className="btn-track">Suivre</button>
                                            <button className="btn-update">Mettre à jour</button>
                                            <button className="btn-details">Détails</button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Add Livraison Modal */}
                        <div id="addLivraisonModal" className="modal" style={{display: 'none'}}>
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h3>➕ Planifier une Livraison</h3>
                                    <button className="modal-close" onClick={() => document.getElementById('addLivraisonModal').style.display = 'none'}>
                                        ×
                                    </button>
                                </div>
                                <form onSubmit={handleAddLivraison}>
                                    <div className="form-group">
                                        <label>Date de Livraison *</label>
                                        <input
                                            type="date"
                                            value={newLivraison.dateLivraison}
                                            onChange={(e) => setNewLivraison({...newLivraison, dateLivraison: e.target.value})}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Commande *</label>
                                        <select
                                            value={newLivraison.commandeId}
                                            onChange={(e) => setNewLivraison({...newLivraison, commandeId: e.target.value})}
                                            required
                                        >
                                            <option value="">Sélectionner une commande</option>
                                            {commandes.map(commande => (
                                                <option key={commande.id} value={commande.id}>
                                                    Commande #{commande.id} - Client {commande.clientId}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label>Adresse de Livraison *</label>
                                        <textarea
                                            placeholder="Adresse complète pour la livraison"
                                            value={newLivraison.adresse}
                                            onChange={(e) => setNewLivraison({...newLivraison, adresse: e.target.value})}
                                            rows="3"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Livreur ID</label>
                                        <input
                                            type="number"
                                            placeholder="ID du livreur"
                                            value={newLivraison.livreurId}
                                            onChange={(e) => setNewLivraison({...newLivraison, livreurId: e.target.value})}
                                        />
                                    </div>

                                    <div className="modal-footer">
                                        <button type="button" className="btn-secondary" onClick={() => document.getElementById('addLivraisonModal').style.display = 'none'}>
                                            Annuler
                                        </button>
                                        <button type="submit" className="btn-primary">
                                            Planifier la Livraison
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default App;