import React, { useState, useEffect } from "react";
import axios from "axios";
import Rating from "react-rating-stars-component";
import { Drawer, Table, TableHead, TableRow, TableCell, TableBody, Button } from "@material-ui/core";

const RecipeTable = () => {
  const [recipes, setRecipes] = useState([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [total, setTotal] = useState(0);
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  useEffect(() => {
    axios.get(`/api/recipes?page=${page}&limit=${limit}`)
      .then(res => {
        setRecipes(res.data.data);
        setTotal(res.data.total);
      });
  }, [page, limit]);

  return (
    <div className="p-4">
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Title</TableCell>
            <TableCell>Cuisine</TableCell>
            <TableCell>Rating</TableCell>
            <TableCell>Total Time</TableCell>
            <TableCell>Serves</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {recipes.map(r => (
            <TableRow key={r.id} onClick={() => setSelectedRecipe(r)} style={{ cursor: "pointer" }}>
              <TableCell>{r.title.length > 40 ? r.title.substring(0, 40) + "..." : r.title}</TableCell>
              <TableCell>{r.cuisine}</TableCell>
              <TableCell><Rating value={r.rating} edit={false} /></TableCell>
              <TableCell>{r.total_time} min</TableCell>
              <TableCell>{r.serves}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Pagination controls */}
      <div className="flex gap-2 mt-4">
        <Button onClick={() => setPage(p => Math.max(1, p - 1))}>Prev</Button>
        <span>Page {page} of {Math.ceil(total / limit)}</span>
        <Button onClick={() => setPage(p => p + 1)}>Next</Button>
      </div>

      {/* Drawer Detail View */}
      <Drawer anchor="right" open={!!selectedRecipe} onClose={() => setSelectedRecipe(null)}>
        {selectedRecipe && (
          <div className="p-4 w-96">
            <h2 className="font-bold">{selectedRecipe.title}</h2>
            <p className="text-gray-500">{selectedRecipe.cuisine}</p>
            <p className="mt-2"><b>Description:</b> {selectedRecipe.description}</p>
            <p><b>Total Time:</b> {selectedRecipe.total_time} min</p>
            <details>
              <summary>Show Prep & Cook Times</summary>
              <p>Prep Time: {selectedRecipe.prep_time} min</p>
              <p>Cook Time: {selectedRecipe.cook_time} min</p>
            </details>
            <h3 className="mt-4 font-semibold">Nutrients</h3>
            <pre>{JSON.stringify(JSON.parse(selectedRecipe.nutrients), null, 2)}</pre>
          </div>
        )}
      </Drawer>

      {recipes.length === 0 && <p>No results found</p>}
    </div>
  );
};

export default RecipeTable;