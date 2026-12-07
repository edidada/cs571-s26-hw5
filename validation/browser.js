async (page) => {
  let checks=0,requests=0;
  const assert=(ok,label)=>{if(!ok)throw new Error(label);checks++;};
  const cats=[{id:'cat-a',name:'Smokey',imgIds:['one.jpg','two.jpg'],gender:'Male',breed:'Domestic Shorthair',age:25,description:'A friendly fixture cat.'},{id:'cat-b',name:'Pepper',imgIds:['three.jpg'],gender:'Female',breed:'Domestic Longhair',age:8}];
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',msg=>{if(msg.type()==='error'&&/unique.*key|same key/i.test(msg.text()))errors.push(msg.text());});
  await page.addInitScript(()=>{window.__alerts=[];window.alert=value=>window.__alerts.push(String(value));});
  await page.route('https://cdn.jsdelivr.net/**',route=>route.fulfill({path:'/tmp/bootstrap-fixture/node_modules/bootstrap/dist/css/bootstrap.min.css',contentType:'text/css'}));
  await page.route('https://raw.githubusercontent.com/CS571-S26/hw5-api-static-content/**',route=>route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="#d6e9dc"/><text x="100" y="150">Fixture cat</text></svg>'}));
  await page.route('https://cs571api.cs.wisc.edu/**',async route=>{
    if(route.request().url().endsWith('badgerguard.js'))await route.fulfill({contentType:'application/javascript',body:'window.CS571={getBadgerId:()=>"fixture-only"};'});
    else {requests++;assert(route.request().headers()['x-cs571-id']==='fixture-only','request ID header');await route.fulfill({contentType:'application/json',body:JSON.stringify(cats)});}
  });
  await page.goto('http://127.0.0.1:8765');
  await page.getByRole('link',{name:'Available Cats',exact:true}).click();
  await page.getByRole('heading',{name:'Smokey',exact:true}).waitFor();
  assert(await page.locator('.card').count()===2,'both available cats');
  const card=name=>page.locator('.card').filter({has:page.getByRole('heading',{name,exact:true})});
  assert(await card('Smokey').locator('img').getAttribute('alt')==='A picture of Smokey','picture alt');
  for(const [width,columns] of [[400,1],[1280,2]]){
    await page.setViewportSize({width,height:1000});
    if(width===400)await page.getByRole('button',{name:'Toggle navigation'}).click();
    const tops=await page.locator('.row > div').evaluateAll(nodes=>nodes.map(node=>node.getBoundingClientRect().top));
    assert(tops.filter(top=>Math.abs(top-tops[0])<1).length===columns,`responsive ${width}`);
  }
  await card('Smokey').getByRole('button',{name:'show more',exact:true}).click();
  assert((await card('Smokey').innerText()).includes('Gender: Male')&&(await card('Smokey').innerText()).includes('Age: 25 month(s)'),'details visible');
  assert(await card('Smokey').locator('.carousel-item').count()===2,'all carousel photos');
  await card('Smokey').getByRole('button',{name:'Next',exact:true}).click();
  await card('Smokey').getByRole('button',{name:'show less',exact:true}).click();
  assert(await card('Smokey').locator('.carousel').count()===0,'collapsed restores one image');
  await card('Pepper').getByRole('button',{name:'show more',exact:true}).click();
  assert(!(await card('Pepper').innerText()).includes('undefined'),'missing description omitted');
  await page.screenshot({path:'output/playwright/available.png',fullPage:true});
  await card('Smokey').getByRole('button',{name:'save',exact:true}).click();
  assert(await page.evaluate(()=>window.__alerts.pop())==='Smokey has been added to your basket!','save alert');
  assert(await page.getByRole('heading',{name:'Smokey',exact:true}).count()===0,'saved immediately removed');
  await page.getByRole('link',{name:'My Basket',exact:true}).click();
  assert(await page.locator('.card').count()===1,'only saved cat in basket');
  assert(await page.getByRole('button',{name:'show more',exact:true}).count()===0,'basket has no detail toggle');
  await page.getByRole('button',{name:'unselect',exact:true}).click();
  assert(await page.evaluate(()=>window.__alerts.pop())==='Smokey has been removed from your basket!','unselect alert');
  await page.getByText('You have no buds in your basket!',{exact:true}).waitFor();
  await page.getByRole('link',{name:'Available Cats',exact:true}).click();
  await card('Smokey').getByRole('button',{name:'save',exact:true}).click();
  await page.getByRole('link',{name:'My Basket',exact:true}).click();
  await page.getByRole('button',{name:'adopt',exact:true}).click();
  assert(await page.evaluate(()=>window.__alerts.pop())==='Smokey has been adopted!','adopt alert');
  await page.getByText('You have no buds in your basket!',{exact:true}).waitFor();
  await page.getByRole('link',{name:'Available Cats',exact:true}).click();
  assert(await page.getByRole('heading',{name:'Smokey',exact:true}).count()===0,'adopted removed from availability');
  await card('Pepper').getByRole('button',{name:'save',exact:true}).click();
  await page.getByText('No buds are available for adoption!',{exact:true}).waitFor();
  assert(requests===1,'pages use context without refetch');
  await page.reload();
  await page.getByText('No buds are available for adoption!',{exact:true}).waitFor();
  await page.getByRole('link',{name:'My Basket',exact:true}).click();
  await card('Pepper').getByRole('heading',{name:'Pepper',exact:true}).waitFor();
  assert(await page.getByRole('heading',{name:'Smokey',exact:true}).count()===0,'adoption persists after reload');
  assert(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('savedCatIds')).join())==='cat-b','saved session IDs');
  assert(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('adoptedCatIds')).join())==='cat-a','adopted session IDs');
  await page.screenshot({path:'output/playwright/basket.png',fullPage:true});
  await page.evaluate(()=>window.history.pushState({},'', '/bogus'));
  await page.reload();
  assert((await page.locator('body').innerText()).includes('404'),'unknown route no match');
  assert(errors.length===0,'no uncaught exceptions or key errors');
  return {marker:'HW5_BROWSER_CHECKS_PASSED',checks,api:'explicit fixtures; no real adoption or provider writes'};
}
