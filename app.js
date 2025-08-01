const express = require('express')
const path = require('path')
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const app = express()
app.use(express.json())
const dbPath = path.join(__dirname, 'covid19India.db')
let db = null
const intilizeDbAndServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })
    app.listen(3000, () => {
      console.log('Server Initiated SuccessFully')
    })
  } catch (e) {
    console.log(`DB Error: ${e.message}`)
    process.exit(1)
  }
}
intilizeDbAndServer()
totalArray = i => {
  return {
    totalCases: i['sum(cases)'],
    totalCured: i['sum(cured)'],
    totalActive: i['sum(active)'],
    totalDeaths: i['sum(deaths)'],
  }
}

arrayGetStateList = i => {
  return {
    stateId: i.state_id,
    stateName: i.state_name,
    population: i.population,
  }
}
arrayGetDistrictList = i => {
  return {
    districtId: i.district_id,
    districtName: i.district_name,
    stateId: i.state_id,
    cases: i.cases,
    cured: i.cured,
    active: i.active,
    deaths: i.deaths,
  }
}

// API 1
app.get('/states/', async (request, response) => {
  const getStatesQuery = `SELECT * FROM state;`
  const getStatesList = await db.all(getStatesQuery)
  response.send(getStatesList.map(i => arrayGetStateList(i)))
})

// API 2
app.get('/states/:stateId/', async (request, response) => {
  const {stateId} = request.params
  const getStateQuery = `SELECT * FROM state WHERE state_id=${stateId};`
  const getStateList = await db.get(getStateQuery)
  response.send(arrayGetStateList(getStateList))
})

//API 3
app.post('/districts/', async (request, response) => {
  const districtDetails = request.body
  const {districtName, stateId, cases, cured, active, deaths} = districtDetails
  const addDistrictQuery = `INSERT INTO district (district_name,state_id,cases,cured,active,deaths) VALUES ('${districtName}',${stateId},'${cases}','${cured}','${active}','${deaths}');`
  const dbResponse = await db.run(addDistrictQuery)
  const district_id = dbResponse.lastID
  response.send('District Successfully Added')
})

// API 4
app.get('/districts/:districtId/', async (request, response) => {
  const {districtId} = request.params
  const getDistrictQuery = `SELECT * FROM district WHERE district_id=${districtId};`
  const getDistrictList = await db.get(getDistrictQuery)
  response.send(arrayGetDistrictList(getDistrictList))
})

// API 5
app.delete('/districts/:districtId/', async (request, response) => {
  const {districtId} = request.params
  const deleteDistrictQuery = `DELETE FROM district WHERE district_id=${districtId};`
  await db.run(deleteDistrictQuery)
  response.send('District Removed')
})

// API 6
app.put('/districts/:districtId/', async (request, response) => {
  const districtDetails = request.body
  const {districtId} = request.params
  const {districtName, stateId, cases, cured, active, deaths} = districtDetails
  const updateDistrictQuery = `UPDATE district SET district_name='${districtName}',state_id=${stateId},cases=${cases},cured=${cured},active=${active}, deaths=${deaths} WHERE district_id=${districtId};`
  await db.run(updateDistrictQuery)
  response.send('District Details Updated')
})

// API 7
app.get('/states/:stateId/stats/', async (request, response) => {
  const {stateId} = request.params
  const totalStateQuery = `SELECT sum(cases), sum(cured), sum(active), sum(deaths) from district WHERE state_id=${stateId};`
  const totalDetails = await db.get(totalStateQuery)
  response.send(totalArray(totalDetails))
})

const array = i => {
  return {
    stateName: i.state_name,
  }
}
// API 8
app.get('/districts/:districtId/details/', async (request, response) => {
  const {districtId} = request.params
  const findStateNameQuery = `SELECT state_id FROM district where district_id = ${districtId};`
  const getDistrictIdQueryResponse = await db.get(findStateNameQuery)
  const getStateNameQuery = `select state_name from state where state_id = ${getDistrictIdQueryResponse.state_id};`
  const getStateNameQueryResponse = await db.get(getStateNameQuery)
  response.send(array(getStateNameQueryResponse))
})

module.exports=app;
