describe('the dommy start snippet', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.replaceChildren();
  });

  it('runs as pasted: a link click shows the message page', async () => {
    // the move scrolls to the top, which jsdom only reports as missing
    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    await import('./start.dommy');
    await vi.waitFor(() => expect(document.querySelector('main h1')?.textContent).toBe('Inbox'));

    document.querySelectorAll('a')[1]?.click();

    await vi.waitFor(() => expect(document.querySelector('main h1')?.textContent).toBe('Message 7'));
  });
});
