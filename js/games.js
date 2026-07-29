        //searcher
        const input = document.getElementById("search-input");
        input.addEventListener("input", ()=>{
        const game_search = input.value.toLowerCase();
         
          games.forEach((game) =>{
            const game_name = game.textContent.toLowerCase();

            if(game_name.includes(game_search)){
                game.style.display = 'block';
            } else{
                game.style.display = 'none';
            }
          });
        })
        