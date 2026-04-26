const http = require('http');
const fs = require('fs');
const path = require('path');

const server = http.createServer(async (req, res) => {
    if (req.url === '/' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end('Recipes API. Go to /api/recipes');
    } else if (req.url === '/api/recipes' && req.method === 'GET') {
        const recipesDataPath = path.join(__dirname, 'Recipe.json');
        const data = await fs.promises.readFile(recipesDataPath, 'utf-8');
        const recipes = JSON.parse(data);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(recipes));
    } else if (req.url.startsWith('/api/recipes/') && req.method === 'GET') {
        const recipeId = req.url.split('/')[3];
        const recipesDataPath = path.join(__dirname, 'Recipe.json');
        const data = await fs.promises.readFile(recipesDataPath, 'utf-8');
        const recipes = JSON.parse(data);
        const recipe = recipes.find(r => r.id === parseInt(recipeId));
        if (recipe) {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(recipe));
        } else {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('Recipe Not Found');
        }
    } else if (req.url.startsWith('/api/recipes/') && req.method === 'PUT') {
        const recipeId = req.url.split('/')[3];
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', async () => {
            const updatedRecipe = JSON.parse(body);
            updatedRecipe.id = parseInt(recipeId);
            const recipesDataPath = path.join(__dirname, 'Recipe.json');
            const data = await fs.promises.readFile(recipesDataPath, 'utf-8');
            const recipesList = JSON.parse(data);
            const index = recipesList.findIndex(r => r.id === updatedRecipe.id);
            if (index !== -1) {
                recipesList[index] = updatedRecipe;
                await fs.promises.writeFile(recipesDataPath, JSON.stringify(recipesList, null, 2));
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(updatedRecipe));
            } else {
                res.writeHead(404, { 'Content-Type': 'text/plain' });
                res.end('Recipe Not Found');
            }
        });
    } else if (req.url.startsWith('/api/recipes/') && req.method === 'DELETE') {
        const recipeId = req.url.split('/')[3];
        const recipesDataPath = path.join(__dirname, 'Recipe.json');
        const data = await fs.promises.readFile(recipesDataPath, 'utf-8');
        const recipesList = JSON.parse(data);
        const index = recipesList.findIndex(r => r.id === parseInt(recipeId));
        if (index !== -1) {
            recipesList.splice(index, 1);
            await fs.promises.writeFile(recipesDataPath, JSON.stringify(recipesList, null, 2));
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: 'Recipe deleted successfully' }));
        } else {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('Recipe Not Found');
        }
    } else if (req.url === '/api/recipes' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        
        req.on('end', async () => {
            const newRecipe = JSON.parse(body);
            const addedRecipe = await addRecipe(newRecipe);
            res.writeHead(201, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(addedRecipe));
        });
    } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
    }
});

const addRecipe = async (recipe) => {
    const recipesDataPath = path.join(__dirname, 'Recipe.json');
    const data = await fs.promises.readFile(recipesDataPath, 'utf-8');
    const recipesList = JSON.parse(data);
    const newId = recipesList.length > 0 ? recipesList[recipesList.length - 1].id + 1 : 1;
    recipe.id = newId;
    recipesList.push(recipe);
    await fs.promises.writeFile(recipesDataPath, JSON.stringify(recipesList, null, 2));
    return recipe;
}

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});