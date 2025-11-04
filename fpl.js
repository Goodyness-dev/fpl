export async function FPL(){
   try{

    const URL = `https://fantasy.premierleague.com/api/leagues-classic/656489/standings/
`
    const res = await fetch (URL, {
        headers:{
            "Content-Type": "application/json"

        }
    })
  if(!res.ok){
    console.log("Could't fetch data")
  }

  const data =  await res.json()

  const results = data.standings.results
  

  const sorted = [...results].sort((a,b)=> b.event_total - a.event_total)

  const motw = sorted[0]

  const fotw = sorted[sorted.length - 1]

  const summary = `${motw.player_name} (${motw.entry_name}) — ${motw.event_total} pts

FRAUD OF THE WEEK  
${fotw.player_name} (${fotw.entry_name}) — ${fotw.event_total} pts`

return summary
   }catch(err){
     console.log("there was an error:", err)
   }
}