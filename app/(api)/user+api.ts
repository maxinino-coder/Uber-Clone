import { neon } from '@neondatabase/serverless';

export async function POST(request: Request) {
  try {
    console.log('DATABASE_URL exists:', !!process.env.DATABASE_URL);
    console.log('DATABASE_URL value:', process.env.DATABASE_URL?.substring(0, 30));
    
    const text = await request.text();
    console.log('Raw body:', text);
    
    const { name, email, clerk_id } = JSON.parse(text);
    
    if (!name || !email || !clerk_id) {
      return Response.json({ error: "Missing required fields" }, { status: 400 });
    }

    const sql = neon(`${process.env.DATABASE_URL}`);
    
    const response = await sql`
      INSERT INTO users (name, email, clerk_id)
      VALUES (${name}, ${email}, ${clerk_id})
      RETURNING *
    `;

    return Response.json({ data: response }, { status: 201 });
  } catch (error) {
    console.log('API route error:', String(error));
    return Response.json({ error: String(error) }, { status: 500 });
  }
}