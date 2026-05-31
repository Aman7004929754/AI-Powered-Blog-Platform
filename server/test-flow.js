const PORT = process.env.PORT || 4000;
const BASE_URL = `http://localhost:${PORT}/api`;

async function runTests() {
  console.log('🚀 Starting End-to-End API Integration Test...');

  // 1. Register User
  const username = `user_${Date.now()}`;
  const email = `${username}@example.com`;
  const password = 'password123';

  console.log(`\n1. Registering user: ${username}`);
  const regRes = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password })
  });
  const regData = await regRes.json();
  if (regRes.status !== 201) throw new Error(`Registration failed: ${JSON.stringify(regData)}`);
  console.log('✅ User registered successfully!');
  const token = regData.token;

  // 2. Login User
  console.log('\n2. Logging in user...');
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const loginData = await loginRes.json();
  if (loginRes.status !== 200) throw new Error(`Login failed: ${JSON.stringify(loginData)}`);
  console.log('✅ Login successful!');

  // 3. AI Generate Blog Post
  console.log('\n3. Requesting AI blog generation...');
  const genRes = await fetch(`${BASE_URL}/ai/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      topic: 'Artificial Intelligence in Medicine',
      tone: 'professional',
      length: 'short',
      keywords: ['healthcare', 'diagnostics', 'accuracy']
    })
  });
  const genData = await genRes.json();
  if (genRes.status !== 200) throw new Error(`AI generation failed: ${JSON.stringify(genData)}`);
  console.log('✅ AI generation successful!');
  console.log(`Preview of content:\n${genData.content.slice(0, 150)}...\n`);

  // 4. AI Title Suggestions
  console.log('4. Requesting AI title suggestions...');
  const titlesRes = await fetch(`${BASE_URL}/ai/titles`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ topic: 'Artificial Intelligence in Medicine' })
  });
  const titlesData = await titlesRes.json();
  if (titlesRes.status !== 200) throw new Error(`AI titles failed: ${JSON.stringify(titlesData)}`);
  console.log('✅ AI titles successful! Suggestions:', titlesData.titles);
  const chosenTitle = titlesData.titles[0];

  // 5. AI SEO Optimizer
  console.log('\n5. Requesting AI SEO optimization...');
  const seoRes = await fetch(`${BASE_URL}/ai/seo`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ title: chosenTitle, content: genData.content })
  });
  const seoData = await seoRes.json();
  if (seoRes.status !== 200) throw new Error(`AI SEO failed: ${JSON.stringify(seoData)}`);
  console.log('✅ AI SEO optimization successful! Metadata:', seoData);

  // 6. Create Blog Post (Draft)
  console.log('\n6. Creating blog post (Draft)...');
  const createRes = await fetch(`${BASE_URL}/posts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      title: chosenTitle,
      content: genData.content,
      category: 'Science',
      tags: seoData.tags,
      coverImage: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef',
      status: 'draft',
      metaTitle: seoData.metaTitle,
      metaDescription: seoData.metaDescription,
      aiGenerated: true
    })
  });
  const createData = await createRes.json();
  if (createRes.status !== 201) throw new Error(`Create post failed: ${JSON.stringify(createData)}`);
  console.log(`✅ Draft post created! ID: ${createData._id}, Slug: ${createData.slug}`);
  const postId = createData._id;
  const postSlug = createData.slug;

  // 7. Update Post to Published
  console.log('\n7. Publishing blog post...');
  const updateRes = await fetch(`${BASE_URL}/posts/${postId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ status: 'published' })
  });
  const updateData = await updateRes.json();
  if (updateRes.status !== 200) throw new Error(`Update post failed: ${JSON.stringify(updateData)}`);
  console.log(`✅ Post published successfully! Status: ${updateData.status}`);

  // 8. Fetch Single Post (Public)
  console.log(`\n8. Fetching post publicly by slug: ${postSlug}`);
  const getRes = await fetch(`${BASE_URL}/posts/${postSlug}`);
  const getData = await getRes.json();
  if (getRes.status !== 200) throw new Error(`Fetch post failed: ${JSON.stringify(getData)}`);
  console.log(`✅ Post fetched! Title: "${getData.title}" by ${getData.author?.username}`);
  console.log(`Views: ${getData.views}, Read Time: ${getData.readTime} min`);

  // 9. Like Post
  console.log('\n9. Liking the blog post...');
  const likeRes = await fetch(`${BASE_URL}/posts/${postId}/like`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const likeData = await likeRes.json();
  if (likeRes.status !== 200) throw new Error(`Like post failed: ${JSON.stringify(likeData)}`);
  console.log(`✅ Post liked! Total likes: ${likeData.likes}, Liked status: ${likeData.liked}`);

  // 10. List My Posts
  console.log('\n10. Listing my posts (Dashboard)...');
  const myRes = await fetch(`${BASE_URL}/posts/user/my`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const myData = await myRes.json();
  if (myRes.status !== 200) throw new Error(`List posts failed: ${JSON.stringify(myData)}`);
  console.log(`✅ Fetched dashboard posts! Total posts: ${myData.length}`);

  // 11. Delete Post
  console.log('\n11. Deleting post...');
  const delRes = await fetch(`${BASE_URL}/posts/${postId}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const delData = await delRes.json();
  if (delRes.status !== 200) throw new Error(`Delete post failed: ${JSON.stringify(delData)}`);
  console.log('✅ Post deleted successfully!');

  console.log('\n🎉 ALL TESTS PASSED SUCCESSFULLY! The backend & AI systems are fully operational.');
}

runTests().catch(err => {
  console.error('\n❌ TEST FAILED:', err);
  process.exit(1);
});
