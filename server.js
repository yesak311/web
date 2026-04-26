const http = require('http');
const recipes = require('./Recipe.json');
const fs = require('fs');
const path = require('path');

function parseBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                resolve(JSON.parse(body));
            } catch (err) {
                reject(err);
            }
        });
        req.on('error', reject);
    });
}

const server = http.createServer(async (req, res) => {
    if(req.url === '/' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end('Welcome to the Recipes API. Use /api/recipes to get all recipes or /api/recipes/:id to get a specific recipe.');
    } else if(req.url === '/api/recipes' && req.method === 'GET') {
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(recipes));
    } else if (req.url.startsWith('/api/recipes/') && req.method === 'GET') {
        const recipeId = req.url.split('/')[3];
        const recipe = recipes.find(r => r.id === parseInt(recipeId));
        if (recipe) {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(recipe));
        } else {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('Recipe Not Found');
        }
    } else if (req.url === '/api/recipes' && req.method === 'POST') {
        try {
            const newRecipe = await parseBody(req);
            const addedRecipe = await addRecipe(newRecipe);
            res.writeHead(201, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(addedRecipe));
        } catch (err) {
            res.writeHead(400, { 'Content-Type': 'text/plain' });
            res.end('Bad Request');
        }
    } else if (req.url.startsWith('/api/recipes/') && req.method === 'PUT') {
        const recipeId = req.url.split('/')[3];
        try {
            const updatedRecipe = await parseBody(req);
            updatedRecipe.id = parseInt(recipeId);
            const result = await updateRecipe(updatedRecipe);
            if (result) {
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(result));
            } else {
                res.writeHead(404, { 'Content-Type': 'text/plain' });
                res.end('Recipe Not Found');
            }
        } catch (err) {
            res.writeHead(400, { 'Content-Type': 'text/plain' });
            res.end('Bad Request');
        }
    } else if (req.url.startsWith('/api/recipes/') && req.method === 'DELETE') {
        const recipeId = req.url.split('/')[3];
        const result = await deleteRecipe(parseInt(recipeId));
        if (result) {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: 'Recipe deleted successfully' }));
        } else {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('Recipe Not Found');
        }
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

const updateRecipe = async (recipe) => {
    const recipesDataPath = path.join(__dirname, 'Recipe.json');
    const data = await fs.promises.readFile(recipesDataPath, 'utf-8');
    const recipesList = JSON.parse(data);
    const index = recipesList.findIndex(r => r.id === recipe.id);
    if (index !== -1) {
        recipesList[index] = recipe;
        await fs.promises.writeFile(recipesDataPath, JSON.stringify(recipesList, null, 2));
    }
    return recipe;
}

const deleteRecipe = async (id) => {
    const recipesDataPath = path.join(__dirname, 'Recipe.json');
    const data = await fs.promises.readFile(recipesDataPath, 'utf-8');
    const recipesList = JSON.parse(data);
    const index = recipesList.findIndex(r => r.id === id);
    if (index !== -1) {
        recipesList.splice(index, 1);
        await fs.promises.writeFile(recipesDataPath, JSON.stringify(recipesList, null, 2));
        return true;
    }
    return false;
}

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});