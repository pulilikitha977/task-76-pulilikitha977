const express=require("express");
const OpenAI=require("openai");
const fs=require("fs");
require("dotenv").config();

const app=express();

app.use(express.json());
app.use(express.static("public"));

const client=new OpenAI({
 apiKey:process.env.OPENAI_API_KEY
});

function saveHistory(question,response){

let history=[];

if(fs.existsSync("history.json")){

history=JSON.parse(
fs.readFileSync("history.json")
);

}

history.push({
question,
response,
time:new Date()
});

fs.writeFileSync(
"history.json",
JSON.stringify(history,null,2)
);

}

app.post("/ask",async(req,res)=>{

try{

const question=req.body.question;

if(!question){

return res.json({
error:"Question cannot be empty"
});

}

const response=
await client.chat.completions.create({

model:"gpt-4.1-mini",

messages:[

{
role:"system",

content:`You are a helpful teacher who explains step-by-step.

Return output in this format:

Explanation:
<explanation>

Example:
<example>`
},

{
role:"user",
content:question
}

]

});

const result=
response.choices[0].message.content;

saveHistory(question,result);

res.json({
result
});

}

catch(error){

res.json({
error:"API failed"
});

}

});

app.listen(3000,()=>{

console.log(
"Server running on port 3000"
);

});