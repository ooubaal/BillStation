import React, { useState, useEffect } from 'react';
import { initializeDatabase, db } from './db';
import { DocType, DocumentModel } from './types';
import { Navbar } from './components/layout/Navbar';
import { Sidebar, NavTab } from './components/layout/Sidebar';
import { DashboardView } from './components/reports/DashboardView';
import { DocumentList } from './components/documents/DocumentList';
import { DocumentEditor } from './components/documents/DocumentEditor';
import { DocumentPrintView } from './components/print/DocumentPrintView';
import { CustomerList } from './components/customers/CustomerList';
import { ProductList } from './components/products/ProductList';
import { EmployeeManager } from './components/employees/EmployeeManager';
import { CompanySettings } from './components/company/CompanySettings';
import { SyncModal } from './components/sync/SyncModal';

export const App: React.FC = () => {
  const [isDbReady, setIsDbReady] = useState(false);
  const [activeTab, setActiveTab] = useState<NavTab>('DASHBOARD');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);

  // App View Modes: 'MAIN' | 'DOC_EDITOR' | 'DOC_PRINT'
  const [viewMode, setViewMode] = useState<'MAIN' | 'DOC_EDITOR' | 'DOC_PRINT'>('MAIN');
  const [editorDocType, setEditorDocType] = useState<DocType>('QT');
  const [documentToEdit, setDocumentToEdit] = useState<DocumentModel | null>(null);
  const [documentToPrint, setDocumentToPrint] = useState<DocumentModel | null>(null);

  useEffect(() => {
    initializeDatabase().then(() => {
      setIsDbReady(true);
    });
  }, []);

  const handleNewDocument = (docType: DocType) => {
    setEditorDocType(docType);
    setDocumentToEdit(null);
    setViewMode('DOC_EDITOR');
  };

  const handleEditDocument = (doc: DocumentModel) => {
    setEditorDocType(doc.docType);
    setDocumentToEdit(doc);
    setViewMode('DOC_EDITOR');
  };

  const handlePrintDocument = (doc: DocumentModel) => {
    setDocumentToPrint(doc);
    setViewMode('DOC_PRINT');
  };

  const handleConvertDocument = async (sourceDoc: DocumentModel, targetDocType: DocType) => {
    // Generate new running number for target document type
    const now = new Date();
    const yearMonth = `${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, '0')}`;
    const existing = await db.documents.where('docType').equals(targetDocType).toArray();
    const nextSeq = (existing.length + 1).toString().padStart(4, '0');
    const newDocNumber = `${targetDocType}-${yearMonth}-${nextSeq}`;

    const convertedDoc: DocumentModel = {
      ...sourceDoc,
      id: `doc_${Date.now()}`,
      docType: targetDocType,
      docNumber: newDocNumber,
      issueDate: now.toISOString().split('T')[0],
      referenceDocNumber: `${sourceDoc.docType}: ${sourceDoc.docNumber}`,
      referenceDocId: sourceDoc.id,
      status: 'draft',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };

    setEditorDocType(targetDocType);
    setDocumentToEdit(convertedDoc);
    setViewMode('DOC_EDITOR');
  };

  const handleDocumentSaved = (savedDoc: DocumentModel, printImmediately = false) => {
    if (printImmediately) {
      setDocumentToPrint(savedDoc);
      setViewMode('DOC_PRINT');
    } else {
      setViewMode('MAIN');
    }
  };

  if (!isDbReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3">
          <div className="h-10 w-10 border-4 border-sky-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-700">กำลังโหลดฐานข้อมูล BillStation...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Top Navigation Bar */}
      <Navbar
        onOpenSyncModal={() => setIsSyncModalOpen(true)}
        onNewDocument={handleNewDocument}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      <div className="flex-1 flex">
        {/* Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setActiveTab(tab);
            setViewMode('MAIN');
          }}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          onOpenSyncModal={() => setIsSyncModalOpen(true)}
        />

        {/* Main Content Area */}
        <main className="flex-1 lg:pl-64 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full transition-all">
          {/* 1. Document Editor View */}
          {viewMode === 'DOC_EDITOR' && (
            <DocumentEditor
              initialDocType={editorDocType}
              documentToEdit={documentToEdit}
              onBack={() => setViewMode('MAIN')}
              onSaved={handleDocumentSaved}
            />
          )}

          {/* 2. Document Print View */}
          {viewMode === 'DOC_PRINT' && documentToPrint && (
            <DocumentPrintView
              document={documentToPrint}
              onBack={() => setViewMode('MAIN')}
            />
          )}

          {/* 3. Main Views */}
          {viewMode === 'MAIN' && (
            <>
              {activeTab === 'DASHBOARD' && (
                <DashboardView
                  onNewDocument={handleNewDocument}
                  onViewDocument={handlePrintDocument}
                  onNavigate={(tab) => setActiveTab(tab as NavTab)}
                />
              )}

              {activeTab === 'ALL_DOCS' && (
                <DocumentList
                  activeDocTypeTab="ALL"
                  onNewDocument={handleNewDocument}
                  onEditDocument={handleEditDocument}
                  onPrintDocument={handlePrintDocument}
                  onConvertDocument={handleConvertDocument}
                />
              )}

              {activeTab === 'QT' && (
                <DocumentList
                  activeDocTypeTab="QT"
                  onNewDocument={handleNewDocument}
                  onEditDocument={handleEditDocument}
                  onPrintDocument={handlePrintDocument}
                  onConvertDocument={handleConvertDocument}
                />
              )}

              {activeTab === 'BL' && (
                <DocumentList
                  activeDocTypeTab="BL"
                  onNewDocument={handleNewDocument}
                  onEditDocument={handleEditDocument}
                  onPrintDocument={handlePrintDocument}
                  onConvertDocument={handleConvertDocument}
                />
              )}

              {activeTab === 'TI' && (
                <DocumentList
                  activeDocTypeTab="TI"
                  onNewDocument={handleNewDocument}
                  onEditDocument={handleEditDocument}
                  onPrintDocument={handlePrintDocument}
                  onConvertDocument={handleConvertDocument}
                />
              )}

              {activeTab === 'RC' && (
                <DocumentList
                  activeDocTypeTab="RC"
                  onNewDocument={handleNewDocument}
                  onEditDocument={handleEditDocument}
                  onPrintDocument={handlePrintDocument}
                  onConvertDocument={handleConvertDocument}
                />
              )}

              {activeTab === 'CUSTOMERS' && (
                <CustomerList
                  onSelectCustomerForDoc={(c) => {
                    handleNewDocument('QT');
                  }}
                />
              )}

              {activeTab === 'PRODUCTS' && <ProductList />}

              {activeTab === 'EMPLOYEES' && <EmployeeManager />}

              {activeTab === 'COMPANY' && <CompanySettings />}
            </>
          )}
        </main>
      </div>

      {/* Sync and Cloud Backup Modal */}
      <SyncModal
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
        onDataRestored={() => {
          setViewMode('MAIN');
        }}
      />
    </div>
  );
};

export default App;
