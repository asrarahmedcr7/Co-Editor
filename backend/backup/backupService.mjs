import DocumentService from "../services/document.service.mjs";
import redis from "../redis.mjs";
class BackupService {
    constructor() {
        this.isRunning = false;
        this.interval = null;
    }

    start() {
        if(this.isRunning) {
            console.log('Backup Service already running...');
            return;
        }
        
        console.log('Backup Service is starting...');
        this.interval  = setInterval(async () => {
            try {
                await this.backupAllDocuments();
            }
            catch(error) {
                console.log('Backup cycle failed', error);
            }
        }, 5000);
    }

    stop() {
        if(!this.isRunning) {
            console.log('Backup Service is already stopped');
            return;
        }
        clearInterval(this.interval);
        this.interval = null;
        this.isRunning = false;
        console.log('Backup Service is stopped...');
    }

    async backupAllDocuments() {
        const startTime = Date.now();
        try {
            const keys = await redis.keys('doc-*');
            console.log(`Backing up ${keys.length} documents...`);
            let successCount = 0;
            let errorCount = 0;
            for(const key of keys) {
                const docId = key.replace('doc-', '');
                const content = await redis.get(key);
                try {
                    await DocumentService.updatedocument(docId, content);
                    successCount++;
                }
                catch(error) {
                    console.log(`Failed to save document-${docId}`, error);
                    errorCount++;
                }
            }
            const dureation = Date.now() - startTime;
            console.log(`Backup complete: ${successCount} documents saved, ${errorCount} documents failed, took ${dureation} ms`);
        }
        catch(error) {
            console.log('Backup process failed', error);
        }
    }

}

const backupServiceInstant = new BackupService();
export default backupServiceInstant;