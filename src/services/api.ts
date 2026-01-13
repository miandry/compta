
export interface AppData {
    compta: any[];
    calculator: any[];
}

const API_URL = 'data.json'; // Reads from public/data.json

export const apiService = {
    async getData(): Promise<AppData> {
        try {
            // Add timestamp to prevent caching
            const response = await fetch(`${API_URL}?t=${new Date().getTime()}`);
            if (!response.ok) throw new Error('Network response was not ok');
            const data = await response.json();

            // Merge with local storage to ensure latest edits are preserved
            // Strategy: trust LocalStorage more for recent edits if we can't sync back to file
            const localCompta = JSON.parse(localStorage.getItem('compta_transactions') || 'null');
            const localCalc = JSON.parse(localStorage.getItem('calculator_history') || 'null');

            return {
                compta: localCompta || data.compta || [],
                calculator: localCalc || data.calculator || []
            };
        } catch (error) {
            console.error('Error fetching data.json:', error);
            // Fallback to local storage
            return {
                compta: JSON.parse(localStorage.getItem('compta_transactions') || '[]'),
                calculator: JSON.parse(localStorage.getItem('calculator_history') || '[]')
            };
        }
    },

    async saveData(data: AppData): Promise<void> {
        // NOTE: We cannot save directly to a JSON file via HTTP in the browser without a backend script.
        // Since we removed api.php, we only save to LocalStorage now.

        try {
            localStorage.setItem('compta_transactions', JSON.stringify(data.compta));
            localStorage.setItem('calculator_history', JSON.stringify(data.calculator));
            console.log('Data saved to LocalStorage');
        } catch (error) {
            console.error('Error saving to LocalStorage:', error);
        }
    }
};
