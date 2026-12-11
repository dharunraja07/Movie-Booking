jest.mock('../../src/models/Movie');
jest.mock('../../src/models/Theatre');
jest.mock('../../src/models/Screen');
jest.mock('../../src/models/Show');

const Movie = require('../../src/models/Movie');
const Theatre = require('../../src/models/Theatre');
const Screen = require('../../src/models/Screen');
const Show = require('../../src/models/Show');

const movieService = require('../../src/services/movie.service');
const theatreService = require('../../src/services/theatre.service');
const showService = require('../../src/services/show.service');

describe('Service Layer Unit Tests (Mocked Models)', () => {
  test('movieService.getAllMovies returns sorted movies', async () => {
    const mockMovies = [{ title: 'Inception' }];
    Movie.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue(mockMovies),
    });

    const result = await movieService.getAllMovies();
    expect(result).toEqual(mockMovies);
  });

  test('movieService.getMovieById throws 404 when not found', async () => {
    Movie.findById.mockResolvedValue(null);
    await expect(movieService.getMovieById('missing')).rejects.toThrow('Movie not found.');
  });

  test('theatreService.createTheatre creates theatre', async () => {
    const payload = { name: 'Cineplex', location: 'Downtown', address: '123 St' };
    Theatre.create.mockResolvedValue(payload);
    const result = await theatreService.createTheatre(payload);
    expect(result).toEqual(payload);
  });

  test('showService.createShow rejects screen belonging to different theatre', async () => {
    Movie.findById.mockResolvedValue({ _id: 'm1' });
    Theatre.findById.mockResolvedValue({ _id: 't1' });
    Screen.findById.mockResolvedValue({ _id: 's1', theatre: 't2' });

    await expect(
      showService.createShow({ movie: 'm1', theatre: 't1', screen: 's1' })
    ).rejects.toThrow('Selected screen does not belong to the selected theatre.');
  });

  test('showService.deleteShow throws 404 when show does not exist', async () => {
    Show.findByIdAndDelete.mockResolvedValue(null);
    await expect(showService.deleteShow('s99')).rejects.toThrow('Show not found.');
  });
});

